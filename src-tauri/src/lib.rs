use std::fs;
use std::path::PathBuf;
use std::sync::Mutex;
use tauri::State;

struct StartupFileState(Mutex<Option<String>>);

#[tauri::command]
fn read_text_file(path: String) -> Result<String, String> {
    fs::read_to_string(&path).map_err(|e| format!("Impossible de lire le fichier '{}': {}", path, e))
}

#[tauri::command]
fn write_text_file(path: String, content: String) -> Result<(), String> {
    if let Some(parent) = PathBuf::from(&path).parent() {
        if !parent.as_os_str().is_empty() && !parent.exists() {
            fs::create_dir_all(parent)
                .map_err(|e| format!("Impossible de créer le dossier parent: {}", e))?;
        }
    }
    fs::write(&path, content.as_bytes())
        .map_err(|e| format!("Impossible d'enregistrer le fichier '{}': {}", path, e))
}

#[tauri::command]
fn set_window_title(window: tauri::Window, title: String) -> Result<(), String> {
    window
        .set_title(&title)
        .map_err(|e| format!("Impossible de mettre à jour le titre de la fenêtre: {}", e))
}

#[tauri::command]
fn get_startup_file(state: State<'_, StartupFileState>) -> Option<String> {
    let mut guard = state.0.lock().ok()?;
    guard.take()
}

fn extract_startup_file_from_args() -> Option<String> {
    std::env::args().skip(1).find(|arg| {
        let lower = arg.to_lowercase();
        (lower.ends_with(".happyscenar")
            || lower.ends_with(".json")
            || lower.ends_with(".md")
            || lower.ends_with(".markdown"))
            && PathBuf::from(arg).exists()
    })
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    let initial_file = extract_startup_file_from_args();

    tauri::Builder::default()
        .manage(StartupFileState(Mutex::new(initial_file)))
        .plugin(tauri_plugin_dialog::init())
        .plugin(tauri_plugin_fs::init())
        .plugin(tauri_plugin_shell::init())
        .invoke_handler(tauri::generate_handler![
            read_text_file,
            write_text_file,
            set_window_title,
            get_startup_file
        ])
        .run(tauri::generate_context!())
        .expect("Erreur lors du démarrage de HappyScenar Desktop");
}
