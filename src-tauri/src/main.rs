// Prevents an additional console window on Windows in release builds.
#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

use tauri::Manager;
use tauri_plugin_shell::ShellExt;

fn main() {
    tauri::Builder::default()
        .plugin(tauri_plugin_shell::init())
        .plugin(tauri_plugin_updater::Builder::new().build())
        .setup(|_app| {
            // In release builds, spawn the compiled Python backend sidecar.
            // In dev builds the backend is started manually (`uvicorn main:app --port 8002`).
            #[cfg(not(debug_assertions))]
            {
                let handle = _app.handle().clone();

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

            Ok(())
        })
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
