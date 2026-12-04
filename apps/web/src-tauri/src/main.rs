// Release builds on Windows would otherwise open a console window next to the app.
#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

use tauri::WebviewWindowBuilder;

fn main() {
    tauri::Builder::default()
        // The main window is built here rather than from tauri.conf.json (`create: false`) so it
        // can mirror each route's <title> in the native title bar.
        .setup(|app| {
            WebviewWindowBuilder::from_config(app.handle(), &app.config().app.windows[0])?
                .on_document_title_changed(|window, title| {
                    let _ = window.set_title(&title);
                })
                .build()?;
            Ok(())
        })
        .run(tauri::generate_context!())
        .expect("error while running the desktop app");
}
