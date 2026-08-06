// Prevents an additional console window on Windows in release builds.
#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

use tauri::Manager;
use tauri_plugin_shell::ShellExt;

#[cfg(debug_assertions)]
fn wait_for_port(port: u16, timeout_secs: u64) -> bool {
    use std::net::TcpStream;
    use std::time::{Duration, Instant};
    let deadline = Instant::now() + Duration::from_secs(timeout_secs);
    while Instant::now() < deadline {
        if TcpStream::connect(("127.0.0.1", port)).is_ok() {
            return true;
        }
        std::thread::sleep(Duration::from_millis(300));
    }
    false
}

fn main() {
    tauri::Builder::default()
        .plugin(tauri_plugin_shell::init())
        .plugin(tauri_plugin_updater::Builder::new().build())
        .setup(|app| {
            // Release: spawn the compiled PyInstaller backend sidecar.
            #[cfg(not(debug_assertions))]
            {
                let handle = app.handle().clone();

                let sidecar = handle
                    .shell()
                    .sidecar("binaries/backend")
                    .expect("backend sidecar not found — run PyInstaller first");

                let (rx, child) = sidecar
                    .spawn()
                    .expect("failed to spawn backend sidecar");

                app.manage(child);

                std::thread::spawn(move || {
                    use tauri_plugin_shell::process::CommandEvent;
                    let mut rx = rx;
                    while let Some(event) = tauri::async_runtime::block_on(async { rx.recv().await }) {
                        match event {
                            CommandEvent::Stdout(line) => {
                                eprintln!("[backend] {}", String::from_utf8_lossy(&line));
                            }
                            CommandEvent::Stderr(line) => {
                                eprintln!("[backend:err] {}", String::from_utf8_lossy(&line));
                            }
                            CommandEvent::Terminated(_) => break,
                            _ => {}
                        }
                    }
                });
            }

            // Debug: auto-spawn Vite and the Python backend, wait for both, kill on exit.
            #[cfg(debug_assertions)]
            {
                use std::sync::{Arc, Mutex};

                let project_root = std::env::current_exe()
                    .unwrap()
                    .parent().unwrap() // debug/
                    .parent().unwrap() // target/
                    .parent().unwrap() // src-tauri/
                    .parent().unwrap() // project root
                    .to_path_buf();

                let backend = std::process::Command::new("python")
                    .args(["-m", "uvicorn", "main:app", "--port", "8002"])
                    .current_dir(project_root.join("backend"))
                    .spawn()
                    .expect("failed to spawn Python backend — is Python on PATH?");

                let vite = std::process::Command::new("cmd")
                    .args(["/C", "npm run dev"])
                    .current_dir(&project_root)
                    .spawn()
                    .expect("failed to spawn Vite dev server");

                wait_for_port(8002, 30);
                wait_for_port(5173, 30);

                let children = Arc::new(Mutex::new(vec![backend, vite]));
                let children_clone = Arc::clone(&children);

                app.get_webview_window("main")
                    .unwrap()
                    .on_window_event(move |event| {
                        if let tauri::WindowEvent::Destroyed = event {
                            let mut procs = children_clone.lock().unwrap();
                            for p in procs.iter_mut() {
                                let _ = p.kill();
                            }
                        }
                    });
            }

            Ok(())
        })
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
