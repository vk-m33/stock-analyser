// Prevents an additional console window on Windows in release builds.
#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

use tauri::Manager;
use tauri_plugin_shell::ShellExt;

fn main() {
    tauri::Builder::default()
        .plugin(tauri_plugin_shell::init())
        .plugin(tauri_plugin_updater::Builder::new().build())
        .setup(|app| {
            let handle = app.handle().clone();

            // Spawn the Python backend sidecar on startup.
            // The name must match the externalBin entry in tauri.conf.json (without the platform suffix).
            let sidecar = handle
                .shell()
                .sidecar("binaries/backend")
                .expect("backend sidecar not found — run PyInstaller first");

            let (rx, child) = sidecar
                .spawn()
                .expect("failed to spawn backend sidecar");

            // Keep child alive for the entire app lifetime.
            app.manage(child);

            // Drain stdout/stderr in a background thread so the pipe never blocks.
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

            Ok(())
        })
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
