// Release builds on Windows would otherwise open a console window next to the app.
#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

use tauri::{window::Color, Theme, WebviewWindowBuilder};

// The web app's `canvas` token (neutral-50 / neutral-950), painted before the page loads so the
// window does not flash white. It follows the system theme, which the in-app toggle may override.
const CANVAS_LIGHT: Color = Color(250, 250, 250, 255);
const CANVAS_DARK: Color = Color(10, 10, 10, 255);

fn main() {
    tauri::Builder::default()
        // The main window is built here rather than from tauri.conf.json (`create: false`) so it
        // can mirror each route's <title> into the window's name in the Window menu and Mission Control.
        .setup(|app| {
            let window =
                WebviewWindowBuilder::from_config(app.handle(), &app.config().app.windows[0])?
                    .on_document_title_changed(|window, title| {
                        let _ = window.set_title(&title);
                    })
                    .build()?;
            let canvas = match window.theme()? {
                Theme::Dark => CANVAS_DARK,
                _ => CANVAS_LIGHT,
            };
            window.set_background_color(Some(canvas))?;
            Ok(())
        })
        .run(tauri::generate_context!())
        .expect("error while running the desktop app");
}
