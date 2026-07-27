import { i18n } from './locale.svelte';

type Entry = { en: string; pl: string; es: string };

/**
 * All UI strings, keyed by `<domain>.<name>`. Grows as more components are
 * migrated onto `t()` — one flat object keeps every key greppable and avoids
 * juggling per-file dictionaries for an app this size.
 */
const dict = {
  // --- common ---
  'common.moveUp': { en: 'Move up', pl: 'Przesuń w górę', es: 'Subir' },
  'common.moveDown': { en: 'Move down', pl: 'Przesuń w dół', es: 'Bajar' },
  'common.unnamed': { en: '(unnamed)', pl: '(bez nazwy)', es: '(sin nombre)' },

  // --- setup: header ---
  'setup.title.new': { en: 'New project', pl: 'Nowy projekt', es: 'Nuevo proyecto' },
  'setup.title.settings': { en: 'Project settings', pl: 'Ustawienia projektu', es: 'Ajustes del proyecto' },
  'setup.back': { en: 'Back', pl: 'Wróć', es: 'Volver' },
  'setup.discard': { en: 'Discard', pl: 'Odrzuć', es: 'Descartar' },
  'setup.saveReturn': { en: 'Save & return', pl: 'Zapisz i wróć', es: 'Guardar y volver' },
  'setup.startRecording': { en: 'Start recording →', pl: 'Zacznij nagrywać →', es: 'Empezar a grabar →' },

  // --- setup: 1. match ---
  'setup.match.heading': { en: '1. Match', pl: '1. Mecz', es: '1. Partido' },
  'setup.match.projectName': { en: 'Project name', pl: 'Nazwa projektu', es: 'Nombre del proyecto' },

  // --- setup: 2. pitch ---
  'setup.pitch.heading': { en: '2. Pitch size', pl: '2. Rozmiar boiska', es: '2. Tamaño del campo' },
  'setup.pitch.length': { en: 'Length (m)', pl: 'Długość (m)', es: 'Largo (m)' },
  'setup.pitch.width': { en: 'Width (m)', pl: 'Szerokość (m)', es: 'Ancho (m)' },
  'setup.pitch.note': {
    en: 'Penalty box, center circle and goals keep their official IFAB size whatever the pitch dimensions.',
    pl: 'Pole karne, koło środkowe i bramki zachowują oficjalne wymiary IFAB niezależnie od rozmiaru boiska.',
    es: 'El área penal, el círculo central y las porterías mantienen su tamaño oficial IFAB sin importar las dimensiones del campo.',
  },

  // --- setup: 3. videos ---
  'setup.videos.heading': { en: '3. Videos', pl: '3. Nagrania', es: '3. Videos' },
  'setup.videos.addFiles': { en: '+ Add video file(s)', pl: '+ Dodaj plik(i) wideo', es: '+ Añadir archivo(s) de video' },
  'setup.videos.addYouTube': { en: '+ Add YouTube link', pl: '+ Dodaj link YouTube', es: '+ Añadir enlace de YouTube' },
  'setup.videos.youtubeHint': {
    en: 'YouTube clips stream from the internet; the video owner must allow embedding.',
    pl: 'Klipy YouTube są streamowane z internetu; właściciel filmu musi zezwolić na osadzanie.',
    es: 'Los clips de YouTube se transmiten desde internet; el dueño del video debe permitir la incrustación.',
  },
  'setup.videos.col.hash': { en: '#', pl: '#', es: '#' },
  'setup.videos.col.file': { en: 'File', pl: 'Plik', es: 'Archivo' },
  'setup.videos.col.label': { en: 'Label', pl: 'Etykieta', es: 'Etiqueta' },
  'setup.videos.col.gapBefore': { en: 'Gap before (s)', pl: 'Luka przed (s)', es: 'Salto previo (s)' },
  'setup.videos.col.kickoffAt': { en: 'Kickoff at (s)', pl: 'Start gry (s)', es: 'Saque inicial (s)' },
  'setup.videos.col.duration': { en: 'Duration', pl: 'Długość', es: 'Duración' },
  'setup.videos.col.attacks': { en: '{team} attacks', pl: '{team} atakuje', es: '{team} ataca' },
  'setup.videos.gapBeforeTitle': {
    en: "Real seconds that elapsed before this video's footage starts but weren't recorded (e.g. a recording gap from equipment failure)",
    pl: 'Realne sekundy, które minęły przed początkiem nagrania tego pliku, a nie zostały zarejestrowane na żadnym wideo (np. luka po awarii sprzętu)',
    es: 'Segundos reales que pasaron antes de que empiece este video pero que no se grabaron (p. ej. un salto por un fallo del equipo)',
  },
  'setup.videos.kickoffTitle': {
    en: 'Seconds into the file where play starts',
    pl: 'Sekunda w pliku, w której zaczyna się gra',
    es: 'Segundo del archivo en el que empieza el juego',
  },
  'setup.videos.legend': {
    en: '"Kickoff at" trims footage already on this file, before play starts. "Gap before" adds real match time that was never recorded at all (e.g. an equipment gap between clips).',
    pl: '„Start gry” przycina fragment nagrania PRZED rozpoczęciem gry — ten fragment istnieje w pliku, tylko jest pomijany. „Luka przed” dolicza realny czas meczu, którego w ogóle nie ma na żadnym nagraniu (np. przerwa spowodowana awarią sprzętu między klipami).',
    es: '«Saque inicial» recorta metraje que ya está en este archivo, antes de que empiece el juego. «Salto previo» añade tiempo real de partido que nunca se grabó (p. ej. una interrupción del equipo entre clips).',
  },
  'setup.videos.attackRight': { en: '→ right', pl: '→ prawo', es: '→ derecha' },
  'setup.videos.attackLeft': { en: '← left', pl: '← lewo', es: '← izquierda' },
  'setup.videos.youtubeBadge': { en: 'YouTube', pl: 'YouTube', es: 'YouTube' },
  'setup.videos.promptUrl': {
    en: 'Paste a YouTube video URL (or the 11-character video id):',
    pl: 'Wklej adres URL filmu YouTube (albo 11-znakowe id filmu):',
    es: 'Pega la URL de un video de YouTube (o el id de 11 caracteres del video):',
  },
  'setup.videos.notYouTubeUrl': {
    en: 'That does not look like a YouTube video URL',
    pl: 'To nie wygląda na adres URL filmu YouTube',
    es: 'Eso no parece una URL de video de YouTube',
  },

  // --- setup: 4. squads ---
  'setup.squads.heading': { en: '4. Squads', pl: '4. Składy', es: '4. Plantillas' },
  'setup.squads.instructionsPrefix': {
    en: 'Click a key button, then press the new key. Team 1 defaults to',
    pl: 'Kliknij przycisk klawisza, a następnie wciśnij nowy klawisz. Drużyna 1 domyślnie ma',
    es: 'Haz clic en un botón de tecla y luego pulsa la nueva tecla. El equipo 1 usa por defecto',
  },
  'setup.squads.instructionsSuffix': {
    en: '; team 2 uses the same keys with',
    pl: '; drużyna 2 używa tych samych klawiszy z',
    es: '; el equipo 2 usa las mismas teclas con',
  },
  'setup.squads.anonToggle': {
    en: 'No individual players (one shared shortcut)',
    pl: 'Bez indywidualnych zawodników (jeden wspólny skrót)',
    es: 'Sin jugadores individuales (un atajo compartido)',
  },
  'setup.squads.anonExplain': {
    en: "Handy for an opponent you're not tracking player-by-player — this one key tags the whole team, and fouls/duels/saves against them commit without asking who. Any other players already entered stay saved, just inactive while this is on.",
    pl: 'Przydatne dla przeciwnika, którego nie śledzisz zawodnik po zawodniku — ten jeden klawisz taguje całą drużynę, a faule/pojedynki/obrony przeciwko niej zatwierdzają się bez pytania o zawodnika. Inni wcześniej dodani zawodnicy zostają zapisani, tylko nieaktywni dopóki ta opcja jest włączona.',
    es: 'Útil para un rival al que no sigues jugador por jugador — esta única tecla etiqueta a todo el equipo, y las faltas/duelos/paradas en su contra se registran sin preguntar quién. Los demás jugadores ya introducidos quedan guardados, solo inactivos mientras esta opción esté activada.',
  },
  'setup.squads.labelOptional': { en: 'Label (optional)', pl: 'Etykieta (opcjonalnie)', es: 'Etiqueta (opcional)' },
  'setup.squads.playerName': { en: 'Player name', pl: 'Imię zawodnika', es: 'Nombre del jugador' },
  'setup.squads.positionTitle': { en: 'Position', pl: 'Pozycja', es: 'Posición' },
  'setup.squads.addPlayer': { en: '+ Add player', pl: '+ Dodaj zawodnika', es: '+ Añadir jugador' },
  'setup.squads.teamColorTitle': { en: 'Team color', pl: 'Kolor drużyny', es: 'Color del equipo' },

  // --- setup: 5. starting XI ---
  'setup.xi.heading': { en: '5. Starting XI', pl: '5. Skład wyjściowy', es: '5. Once inicial' },
  'setup.xi.instructions': {
    en: "Pick each team's 11 starters. Event tagging locks to only the players currently on the pitch once a team reaches exactly 11 — leave it partial (or empty) to keep tagging unrestricted, as before.",
    pl: 'Wybierz 11 zawodników wyjściowych każdej drużyny. Tagowanie zdarzeń zawęzi się tylko do graczy aktualnie na boisku, gdy drużyna osiągnie dokładnie 11 — zostaw niepełne (lub puste), żeby tagowanie było bez ograniczeń, jak dotychczas.',
    es: 'Elige los 11 titulares de cada equipo. El etiquetado de eventos se limita solo a los jugadores actualmente en el campo cuando un equipo llega exactamente a 11 — déjalo parcial (o vacío) para que el etiquetado siga sin restricciones, como antes.',
  },
  'setup.xi.noIndividual': {
    en: "No individual players — lineup tracking doesn't apply.",
    pl: 'Brak indywidualnych zawodników — śledzenie składu się nie stosuje.',
    es: 'Sin jugadores individuales — el seguimiento de alineación no aplica.',
  },

  // --- setup: 6. action keys ---
  'setup.actions.heading': { en: '6. Action keys', pl: '6. Klawisze akcji', es: '6. Teclas de acciones' },
  'setup.actions.boundTo': {
    en: '⚠ {key} is bound to: {owners}',
    pl: '⚠ {key} jest przypisany do: {owners}',
    es: '⚠ {key} está asignada a: {owners}',
  },

  // --- setup: 7. possession keys ---
  'setup.possession.heading': { en: '7. Possession keys', pl: '7. Klawisze posiadania piłki', es: '7. Teclas de posesión' },
  'setup.possession.instructions': {
    en: "A separate set from player/action keys — press one any time to mark who has the ball; it stays that way until you press one of the other two.",
    pl: 'Osobny zestaw od klawiszy graczy/akcji — wciśnij dowolny w dowolnym momencie, żeby oznaczyć kto ma piłkę; stan trwa dopóki nie wciśniesz jednego z pozostałych dwóch.',
    es: 'Un conjunto separado de las teclas de jugador/acción — pulsa una en cualquier momento para marcar quién tiene el balón; se mantiene así hasta que pulses una de las otras dos.',
  },
  'setup.possession.teamPossession': { en: '{team} possession', pl: '{team} przy piłce', es: '{team} tiene el balón' },
  'setup.possession.ballOut': { en: 'Ball out of play', pl: 'Piłka poza grą', es: 'Balón fuera del campo' },

  // --- setup: 8. playback settings ---
  'setup.playback.heading': { en: '8. Playback settings', pl: '8. Ustawienia odtwarzania', es: '8. Ajustes de reproducción' },
  'setup.playback.notKeyBindings': {
    en: 'Not key bindings, but related transport tuning.',
    pl: 'To nie są przypisania klawiszy, ale powiązane ustawienia sterowania odtwarzaniem.',
    es: 'No son asignaciones de teclas, sino ajustes relacionados con la reproducción.',
  },
  'setup.playback.jumpLabel': { en: 'jump (seconds)', pl: 'skok (sekundy)', es: 'salto (segundos)' },
  'setup.playback.plainArrowPrefix': { en: 'Plain', pl: 'Same', es: 'Solo las' },
  'setup.playback.plainArrowSuffix': {
    en: 'always steps one frame.',
    pl: 'zawsze przesuwają o jedną klatkę.',
    es: 'avanzan siempre un fotograma.',
  },
  'setup.playback.wheelHint': {
    en: 'Scroll the mouse wheel over the video to change playback speed — up for faster, down for slower.',
    pl: 'Przewiń kółkiem myszy nad wideo, żeby zmienić prędkość odtwarzania — w górę szybciej, w dół wolniej.',
    es: 'Desplaza la rueda del ratón sobre el video para cambiar la velocidad de reproducción — arriba para más rápido, abajo para más lento.',
  },

  // --- setup: validation / prompts ---
  'setup.validate.name': { en: 'Give the project a name', pl: 'Nadaj projektowi nazwę', es: 'Ponle un nombre al proyecto' },
  'setup.validate.video': { en: 'Add at least one video', pl: 'Dodaj przynajmniej jedno nagranie', es: 'Añade al menos un video' },
  'setup.validate.player': {
    en: 'Add at least one player to {team}',
    pl: 'Dodaj przynajmniej jednego zawodnika do {team}',
    es: 'Añade al menos un jugador a {team}',
  },
  'setup.validate.conflicts': {
    en: 'Resolve the key binding conflicts (marked red)',
    pl: 'Rozwiąż konflikty przypisań klawiszy (oznaczone na czerwono)',
    es: 'Resuelve los conflictos de asignación de teclas (marcados en rojo)',
  },
  'setup.validate.someVideosFailed': {
    en: 'Some videos could not be opened — use Locate in the player',
    pl: 'Niektórych nagrań nie udało się otworzyć — użyj „Zlokalizuj” w odtwarzaczu',
    es: 'Algunos videos no se pudieron abrir — usa «Localizar» en el reproductor',
  },
  'setup.confirmDiscard': {
    en: 'Discard this new project?',
    pl: 'Odrzucić ten nowy projekt?',
    es: '¿Descartar este nuevo proyecto?',
  },
  'setup.bindButton.armingTitle': {
    en: 'Press a key or mouse button (Esc to cancel)',
    pl: 'Wciśnij klawisz lub przycisk myszy (Esc anuluje)',
    es: 'Pulsa una tecla o un botón del ratón (Esc para cancelar)',
  },
  'setup.bindButton.idleTitle': {
    en: 'Click, then press the new key or mouse button',
    pl: 'Kliknij, a następnie wciśnij nowy klawisz lub przycisk myszy',
    es: 'Haz clic y luego pulsa la nueva tecla o botón del ratón',
  },

  // --- common ---
  'common.none': { en: '(none)', pl: '(brak)', es: '(ninguno)' },
  'common.all': { en: 'All', pl: 'Wszystkie', es: 'Todos' },
  'common.player': { en: 'Player', pl: 'Zawodnik', es: 'Jugador' },
  'common.edit': { en: 'Edit', pl: 'Edytuj', es: 'Editar' },
  'common.delete': { en: 'Delete', pl: 'Usuń', es: 'Eliminar' },
  'common.close': { en: 'Close', pl: 'Zamknij', es: 'Cerrar' },
  'common.cancel': { en: 'Cancel', pl: 'Anuluj', es: 'Cancelar' },
  'common.save': { en: 'Save', pl: 'Zapisz', es: 'Guardar' },
  'common.loading': { en: 'Loading…', pl: 'Wczytywanie…', es: 'Cargando…' },
  'common.lmb': { en: 'LMB', pl: 'LPM', es: 'BI' },
  'common.rmb': { en: 'RMB', pl: 'PPM', es: 'BD' },
  'common.mmb': { en: 'MMB', pl: 'ŚPM', es: 'BC' },
  'common.videoFileType': { en: 'Video', pl: 'Wideo', es: 'Video' },

  // --- app shell ---
  'app.unsupported.heading': { en: 'Browser not supported', pl: 'Przeglądarka nie jest obsługiwana', es: 'Navegador no compatible' },
  'app.unsupported.prefix': {
    en: 'This tool needs the File System Access API to remember where your video files live. Please open it in',
    pl: 'To narzędzie wymaga File System Access API, aby zapamiętać, gdzie znajdują się Twoje pliki wideo. Otwórz je w przeglądarce',
    es: 'Esta herramienta necesita la File System Access API para recordar dónde están tus archivos de video. Ábrela en',
  },
  'app.unsupported.or': { en: 'or', pl: 'lub', es: 'o' },

  // --- project list ---
  'projectList.tagline': {
    en: 'Manual match analysis — everything stays on your machine.',
    pl: 'Ręczna analiza meczu — wszystko zostaje na Twoim komputerze.',
    es: 'Análisis manual de partidos — todo se queda en tu dispositivo.',
  },
  'projectList.newProject': { en: '+ New project', pl: '+ Nowy projekt', es: '+ Nuevo proyecto' },
  'projectList.importProject': { en: 'Import project (.json)', pl: 'Importuj projekt (.json)', es: 'Importar proyecto (.json)' },
  'projectList.empty': {
    en: 'No projects yet. Create one to get started.',
    pl: 'Brak projektów. Utwórz nowy, aby zacząć.',
    es: 'Aún no hay proyectos. Crea uno para empezar.',
  },
  'projectList.videoCount.one': { en: '{count} video', pl: '{count} nagranie', es: '{count} video' },
  'projectList.videoCount.few': { en: '{count} videos', pl: '{count} nagrania', es: '{count} videos' },
  'projectList.videoCount.many': { en: '{count} videos', pl: '{count} nagrań', es: '{count} videos' },
  'projectList.vs': { en: 'vs', pl: 'vs', es: 'vs' },
  'projectList.exportTitle': {
    en: 'Export as a .json file — share it with anyone; they use “{importLabel}” to load it',
    pl: 'Eksportuj jako plik .json — udostępnij go dowolnej osobie; użyje „{importLabel}”, żeby go wczytać',
    es: 'Exporta como archivo .json — compártelo con quien quieras; usará «{importLabel}» para cargarlo',
  },
  'projectList.export': { en: 'Export', pl: 'Eksportuj', es: 'Exportar' },
  'projectList.deleteTitle': { en: 'Delete project', pl: 'Usuń projekt', es: 'Eliminar proyecto' },
  'projectList.deleteConfirm': {
    en: 'Delete project "{name}" and all its recorded events?',
    pl: 'Usunąć projekt „{name}” i wszystkie jego zarejestrowane zdarzenia?',
    es: '¿Eliminar el proyecto «{name}» y todos sus eventos registrados?',
  },
  'projectList.relink.heading': { en: 'Locate video files', pl: 'Zlokalizuj pliki wideo', es: 'Localizar archivos de video' },
  'projectList.relink.body': {
    en: 'Some video files could not be opened (moved, renamed, or imported from another machine). Point the app at them again:',
    pl: 'Niektórych plików wideo nie udało się otworzyć (przeniesione, zmienione nazwy, albo zaimportowane z innego komputera). Wskaż je ponownie:',
    es: 'Algunos archivos de video no se pudieron abrir (movidos, renombrados o importados desde otro dispositivo). Indícale a la aplicación dónde están de nuevo:',
  },
  'projectList.relink.locate': { en: 'Locate…', pl: 'Zlokalizuj…', es: 'Localizar…' },
  'projectList.relink.continue': { en: 'Continue without video', pl: 'Kontynuuj bez wideo', es: 'Continuar sin video' },
  'projectList.import.overwriteConfirm': {
    en: 'A project "{name}" already exists (same origin as this file).\n\nOK — overwrite it with the imported version.\nCancel — keep both (import as a separate copy).',
    pl: 'Projekt „{name}” już istnieje (to samo pochodzenie co ten plik).\n\nOK — nadpisz go zaimportowaną wersją.\nAnuluj — zachowaj oba (zaimportuj jako osobną kopię).',
    es: 'Ya existe un proyecto «{name}» (mismo origen que este archivo).\n\nAceptar — sobrescríbelo con la versión importada.\nCancelar — conserva ambos (impórtalo como una copia aparte).',
  },
  'projectList.import.success': {
    en: 'Project imported — open it and locate the video files (YouTube clips work right away)',
    pl: 'Zaimportowano projekt — otwórz go i zlokalizuj pliki wideo (klipy YouTube działają od razu)',
    es: 'Proyecto importado — ábrelo y localiza los archivos de video (los clips de YouTube funcionan de inmediato)',
  },
  'projectList.import.failed': {
    en: 'Import failed: not a valid project file',
    pl: 'Import nieudany: to nie jest prawidłowy plik projektu',
    es: 'Error al importar: no es un archivo de proyecto válido',
  },

  // --- session toasts / confirms (shared across record components) ---
  'record.toast.loadVideoFirst': { en: 'Load a video first', pl: 'Najpierw wczytaj wideo', es: 'Carga un video primero' },
  'record.toast.saveEventFailed': {
    en: 'Failed to save event to browser storage',
    pl: 'Nie udało się zapisać zdarzenia w pamięci przeglądarki',
    es: 'No se pudo guardar el evento en el almacenamiento del navegador',
  },
  'record.toast.updateStorageFailed': {
    en: 'Failed to update browser storage',
    pl: 'Nie udało się zaktualizować pamięci przeglądarki',
    es: 'No se pudo actualizar el almacenamiento del navegador',
  },
  'record.toast.saveProjectFailed': {
    en: 'Failed to save project to browser storage',
    pl: 'Nie udało się zapisać projektu w pamięci przeglądarki',
    es: 'No se pudo guardar el proyecto en el almacenamiento del navegador',
  },
  'record.toast.migrated': {
    en: 'Migrated: {count} interception event(s) merged into failed passes',
    pl: 'Migracja: {count} zdarzeń przechwytu scalono z nieudanymi podaniami',
    es: 'Migrado: {count} evento(s) de intercepción combinados con pases fallidos',
  },
  'record.toast.couldNotOpenVideo': {
    en: 'Could not open the video file',
    pl: 'Nie udało się otworzyć pliku wideo',
    es: 'No se pudo abrir el archivo de video',
  },
  'record.toast.anonShared': {
    en: 'This team has one shared shortcut for every player',
    pl: 'Ta drużyna ma jeden wspólny skrót dla wszystkich zawodników',
    es: 'Este equipo tiene un atajo compartido para todos los jugadores',
  },
  'record.toast.benchedPlayer': {
    en: 'That player is on the bench — use ⇄ to bring them on',
    pl: 'Ten zawodnik jest na ławce — użyj ⇄, żeby go wprowadzić',
    es: 'Ese jugador está en el banquillo — usa ⇄ para hacerlo entrar',
  },
  'record.toast.pickSubs': {
    en: 'Pick who comes off and who comes on',
    pl: 'Wybierz kto schodzi, a kto wchodzi',
    es: 'Elige quién sale y quién entra',
  },
  'record.toast.pickSwap': {
    en: 'Pick the two players swapping positions',
    pl: 'Wybierz dwóch zawodników zamieniających się pozycjami',
    es: 'Elige los dos jugadores que cambian de posición',
  },
  'record.confirm.fileMismatch': {
    en: 'Selected file "{newName}" ({newSize} B) does not match the original "{oldName}" ({oldSize} B). Use it anyway?',
    pl: 'Wybrany plik „{newName}” ({newSize} B) nie zgadza się z oryginałem „{oldName}” ({oldSize} B). Użyć go mimo to?',
    es: 'El archivo seleccionado «{newName}» ({newSize} B) no coincide con el original «{oldName}» ({oldSize} B). ¿Usarlo de todos modos?',
  },

  // --- action labels / outcome hints ---
  'action.pass.label': { en: 'Pass', pl: 'Podanie', es: 'Pase' },
  'action.keyPass.label': { en: 'Key pass', pl: 'Kluczowe podanie', es: 'Pase clave' },
  'action.shot.label': { en: 'Shot', pl: 'Strzał', es: 'Tiro' },
  'action.offside.label': { en: 'Offside', pl: 'Spalony', es: 'Fuera de juego' },
  'action.groundDuel.label': { en: 'Ground duel', pl: 'Pojedynek naziemny', es: 'Duelo terrestre' },
  'action.aerialDuel.label': { en: 'Aerial duel', pl: 'Pojedynek górny', es: 'Duelo aéreo' },
  'action.dribble.label': { en: 'Dribble', pl: 'Drybling', es: 'Regate' },
  'action.clearance.label': { en: 'Clearance', pl: 'Wybicie', es: 'Despeje' },
  'action.interception.label': { en: 'Interception', pl: 'Przechwyt', es: 'Intercepción' },
  'action.save.label': { en: 'Save', pl: 'Obrona', es: 'Parada' },
  'action.foul.label': { en: 'Foul', pl: 'Faul', es: 'Falta' },
  'action.turnover.label': { en: 'Turnover', pl: 'Strata', es: 'Pérdida' },

  'action.pass.success': { en: 'completed', pl: 'ukończone', es: 'completado' },
  'action.pass.fail': { en: 'intercepted / out of bounds', pl: 'przechwycone / poza boiskiem', es: 'interceptado / fuera del campo' },
  'action.keyPass.success': { en: 'completed', pl: 'ukończone', es: 'completado' },
  'action.keyPass.fail': { en: 'intercepted / out of bounds', pl: 'przechwycone / poza boiskiem', es: 'interceptado / fuera del campo' },
  'action.shot.success': { en: 'goal', pl: 'gol', es: 'gol' },
  'action.shot.fail': { en: 'saved / off target', pl: 'obronione / niecelne', es: 'parado / fuera' },
  'action.offside.success': { en: 'offside', pl: 'spalony', es: 'fuera de juego' },
  'action.offside.fail': { en: 'offside', pl: 'spalony', es: 'fuera de juego' },
  'action.groundDuel.success': { en: 'attacker won (dribble)', pl: 'wygrany przez atakującego (dryblingiem)', es: 'ganado por el atacante (regate)' },
  'action.groundDuel.fail': { en: 'defender won (tackle)', pl: 'wygrany przez broniącego (odbiór)', es: 'ganado por el defensor (entrada)' },
  'action.aerialDuel.success': { en: 'first player won', pl: 'wygrany przez pierwszego zawodnika', es: 'ganó el primer jugador' },
  'action.aerialDuel.fail': { en: 'first player lost', pl: 'przegrany przez pierwszego zawodnika', es: 'perdió el primer jugador' },
  'action.dribble.success': { en: 'beat the defender', pl: 'minięty obrońca', es: 'superó al defensor' },
  'action.dribble.fail': { en: 'tackled (turnover)', pl: 'odebrana (strata)', es: 'entrada recibida (pérdida)' },
  'action.clearance.success': { en: 'cleared', pl: 'wybita', es: 'despejado' },
  'action.clearance.fail': { en: 'failed', pl: 'nieudana', es: 'fallido' },
  'action.interception.success': { en: 'intercepted', pl: 'przechwycona', es: 'interceptado' },
  'action.interception.fail': { en: 'failed', pl: 'nieudany', es: 'fallida' },
  'action.save.success': { en: 'saved', pl: 'obroniona', es: 'parado' },
  'action.save.fail': { en: 'not held', pl: 'nieutrzymana', es: 'no retenido' },
  'action.foul.success': { en: 'foul won', pl: 'faul odgwizdany', es: 'falta señalada' },
  'action.foul.fail': { en: 'foul won', pl: 'faul odgwizdany', es: 'falta señalada' },
  'action.turnover.success': { en: 'possession lost', pl: 'utracone posiadanie', es: 'posesión perdida' },
  'action.turnover.fail': { en: 'possession lost', pl: 'utracone posiadanie', es: 'posesión perdida' },

  // --- draft state machine (record/DraftHud errors & hints) ---
  'record.draft.selectPlayerAndAction': { en: 'Select a player and an action first', pl: 'Najpierw wybierz zawodnika i akcję', es: 'Selecciona primero un jugador y una acción' },
  'record.draft.selectPlayer': { en: 'Select a player first', pl: 'Najpierw wybierz zawodnika', es: 'Selecciona primero un jugador' },
  'record.draft.selectAction': { en: 'Select an action first', pl: 'Najpierw wybierz akcję', es: 'Selecciona primero una acción' },
  'record.draft.noShotInProgress': { en: 'No shot in progress', pl: 'Żaden strzał nie jest w trakcie rejestrowania', es: 'No hay ningún tiro en curso' },
  'record.draft.noFailedPassInProgress': { en: 'No failed pass in progress', pl: 'Żadne nieudane podanie nie jest w trakcie rejestrowania', es: 'No hay ningún pase fallido en curso' },
  'record.draft.secondPlayerTeammate': { en: 'Second player must be a teammate', pl: 'Drugi zawodnik musi być kolegą z drużyny', es: 'El segundo jugador debe ser un compañero de equipo' },
  'record.draft.secondPlayerOpponent': { en: 'Second player must be an opponent', pl: 'Drugi zawodnik musi być przeciwnikiem', es: 'El segundo jugador debe ser un rival' },
  'record.draft.secondPlayerDifferent': { en: 'Second player must be a different player', pl: 'Drugi zawodnik musi być inną osobą', es: 'El segundo jugador debe ser distinto' },
  'record.draft.clickBallLostFirst': { en: 'Click where the ball was lost first', pl: 'Najpierw kliknij, gdzie piłka została stracona', es: 'Haz clic primero en dónde se perdió el balón' },
  'record.draft.clickBallEndedEsc': { en: 'Click where the ball ended up (Esc to cancel)', pl: 'Kliknij, gdzie piłka trafiła (Esc anuluje)', es: 'Haz clic en dónde terminó el balón (Esc para cancelar)' },
  'record.draft.pressInterceptorOrOut': {
    en: 'Press the interceptor’s key (opponent) — or use the “Out of bounds” button',
    pl: 'Wciśnij klawisz przechwytującego (przeciwnika) — albo użyj przycisku „Poza boiskiem”',
    es: 'Pulsa la tecla del interceptor (rival) — o usa el botón «Fuera del campo»',
  },
  'record.draft.pressInterceptorOrMark': {
    en: 'Press the interceptor’s key — or mark intercepted/out of bounds',
    pl: 'Wciśnij klawisz przechwytującego — albo oznacz przechwyt/poza boiskiem',
    es: 'Pulsa la tecla del interceptor — o marca interceptado/fuera del campo',
  },
  'record.draft.pressSecondPlayerEsc': { en: 'Press the second player’s key (Esc to cancel)', pl: 'Wciśnij klawisz drugiego zawodnika (Esc anuluje)', es: 'Pulsa la tecla del segundo jugador (Esc para cancelar)' },
  'record.draft.noFreezeFrameInProgress': { en: 'No shot freeze frame in progress', pl: 'Żadna klatka zamrożenia strzału nie jest w trakcie rejestrowania', es: 'No hay ninguna imagen congelada de tiro en curso' },
  'record.draft.placeShotEsc': { en: 'Place the shot in the goal modal (Esc to cancel)', pl: 'Umieść strzał w oknie bramki (Esc anuluje)', es: 'Coloca el tiro en la ventana de la portería (Esc para cancelar)' },
  'record.draft.placeShotFirst': { en: 'Place the shot in the goal modal first', pl: 'Najpierw umieść strzał w oknie bramki', es: 'Coloca primero el tiro en la ventana de la portería' },
  'record.draft.placeDefendersFirst': { en: 'Place the defenders (or skip) first', pl: 'Najpierw ustaw obrońców (albo pomiń)', es: 'Coloca primero a los defensores (u omite este paso)' },
  'record.draft.placeKeeperFirst': { en: 'Place the goalkeeper (or skip) first', pl: 'Najpierw ustaw bramkarza (albo pomiń)', es: 'Coloca primero al portero (u omite este paso)' },

  'record.draft.hint.pressPlayerAndAction': { en: 'Press a player key and an action key', pl: 'Wciśnij klawisz zawodnika i klawisz akcji', es: 'Pulsa una tecla de jugador y una tecla de acción' },
  'record.draft.hint.pressPlayer': { en: 'Press a player key', pl: 'Wciśnij klawisz zawodnika', es: 'Pulsa una tecla de jugador' },
  'record.draft.hint.pressAction': { en: 'Press an action key', pl: 'Wciśnij klawisz akcji', es: 'Pulsa una tecla de acción' },
  'record.draft.hint.clickPitch': {
    en: 'Click the pitch: {lmb} = successful, {rmb} = unsuccessful',
    pl: 'Kliknij boisko: {lmb} = udane, {rmb} = nieudane',
    es: 'Haz clic en el campo: {lmb} = exitoso, {rmb} = fallido',
  },
  'record.draft.hint.clickEndOptional': {
    en: 'Click where the ball ended up (optional: press recipient’s key first)',
    pl: 'Kliknij, gdzie piłka trafiła (opcjonalnie: najpierw wciśnij klawisz odbiorcy)',
    es: 'Haz clic en dónde terminó el balón (opcional: pulsa antes la tecla del receptor)',
  },
  'record.draft.hint.clickBallLost': { en: 'Click where the ball was lost', pl: 'Kliknij, gdzie piłka została stracona', es: 'Haz clic en dónde se perdió el balón' },
  'record.draft.hint.pressInterceptorOrMark': {
    en: 'Press the interceptor’s key, or mark intercepted (unknown) / out of bounds',
    pl: 'Wciśnij klawisz przechwytującego, albo oznacz przechwyt (nieznany) / poza boiskiem',
    es: 'Pulsa la tecla del interceptor, o marca interceptado (desconocido) / fuera del campo',
  },
  'record.draft.hint.pressBlocker': { en: 'Press the key of the player who blocked the shot', pl: 'Wciśnij klawisz zawodnika, który zablokował strzał', es: 'Pulsa la tecla del jugador que bloqueó el tiro' },
  'record.draft.hint.pressSaver': { en: 'Press the key of the player who saved the shot', pl: 'Wciśnij klawisz zawodnika, który obronił strzał', es: 'Pulsa la tecla del jugador que paró el tiro' },
  'record.draft.hint.pressFouler': { en: 'Press the key of the player who committed the foul', pl: 'Wciśnij klawisz zawodnika, który sfaulował', es: 'Pulsa la tecla del jugador que cometió la falta' },
  'record.draft.hint.pressOpponent': { en: 'Press the opponent’s key', pl: 'Wciśnij klawisz przeciwnika', es: 'Pulsa la tecla del rival' },
  'record.draft.hint.placeBallOptional': {
    en: 'Place the ball in the goal (optional: press keeper’s key first)',
    pl: 'Umieść piłkę w bramce (opcjonalnie: najpierw wciśnij klawisz bramkarza)',
    es: 'Coloca el balón en la portería (opcional: pulsa antes la tecla del portero)',
  },
  'record.draft.hint.freezeDefenders': { en: 'Freeze frame: click where the defenders were (or skip)', pl: 'Klatka zamrożenia: kliknij, gdzie byli obrońcy (albo pomiń)', es: 'Imagen congelada: haz clic en dónde estaban los defensores (u omite este paso)' },
  'record.draft.hint.freezeKeeper': { en: 'Freeze frame: click where the goalkeeper was (or skip)', pl: 'Klatka zamrożenia: kliknij, gdzie był bramkarz (albo pomiń)', es: 'Imagen congelada: haz clic en dónde estaba el portero (u omite este paso)' },

  // --- record: ActionPanel ---
  'record.actionPanel.heading': { en: 'Actions', pl: 'Akcje', es: 'Acciones' },
  'record.actionPanel.legend': { en: 'Legend', pl: 'Legenda', es: 'Leyenda' },
  'record.actionPanel.lmbSuccessful': { en: 'on pitch = successful', pl: 'na boisku = udane', es: 'en el campo = exitoso' },
  'record.actionPanel.rmbUnsuccessful': { en: 'on pitch = unsuccessful', pl: 'na boisku = nieudane', es: 'en el campo = fallido' },
  'record.actionPanel.escCancels': { en: 'cancels the current event', pl: 'anuluje bieżące zdarzenie', es: 'cancela el evento actual' },

  // --- record: DraftHud ---
  'record.draftHud.playerPlaceholder': { en: 'player?', pl: 'zawodnik?', es: '¿jugador?' },
  'record.draftHud.actionPlaceholder': { en: 'action?', pl: 'akcja?', es: '¿acción?' },
  'record.draftHud.interceptedTitle': { en: 'Mark intercepted without naming who', pl: 'Oznacz przechwyt bez wskazywania kto', es: 'Marca interceptado sin indicar quién' },
  'record.draftHud.intercepted': { en: 'Intercepted', pl: 'Przechwyt', es: 'Interceptado' },
  'record.draftHud.outOfBounds': { en: 'Out of bounds', pl: 'Poza boiskiem', es: 'Fuera del campo' },
  'record.draftHud.cancelTitle': { en: 'Cancel (Esc)', pl: 'Anuluj (Esc)', es: 'Cancelar (Esc)' },

  // --- record: EventEditDialog ---
  'record.eventEdit.heading': { en: 'Edit event — {label}', pl: 'Edytuj zdarzenie — {label}', es: 'Editar evento — {label}' },
  'record.eventEdit.player': { en: 'Player ({team})', pl: 'Zawodnik ({team})', es: 'Jugador ({team})' },
  'record.eventEdit.interceptedBy': { en: 'Intercepted by ({team})', pl: 'Przechwycone przez ({team})', es: 'Interceptado por ({team})' },
  'record.eventEdit.secondPlayer': { en: 'Second player ({team})', pl: 'Drugi zawodnik ({team})', es: 'Segundo jugador ({team})' },
  'record.eventEdit.outOfBoundsOption': { en: '(out of bounds)', pl: '(poza boiskiem)', es: '(fuera del campo)' },
  'record.eventEdit.interceptedUnnamedOption': { en: '(intercepted — player not named)', pl: '(przechwycone — zawodnik nienazwany)', es: '(interceptado — jugador no indicado)' },
  'record.eventEdit.dribbleLabel': { en: 'Dribble', pl: 'Drybling', es: 'Regate' },
  'record.eventEdit.dribbleHint': { en: 'deliberate take-on (unticked = ground duel)', pl: 'celowa próba minięcia (odznaczone = pojedynek naziemny)', es: 'regate deliberado (sin marcar = duelo terrestre)' },
  'record.eventEdit.keyPassHint': { en: 'chance-creating pass', pl: 'podanie kreujące sytuację', es: 'pase que crea una ocasión' },
  'record.eventEdit.outcomeLabel': { en: 'Outcome', pl: 'Wynik', es: 'Resultado' },
  'record.eventEdit.successfulOption': { en: '✓ Successful ({hint})', pl: '✓ Udane ({hint})', es: '✓ Exitoso ({hint})' },
  'record.eventEdit.unsuccessfulOption': { en: '✗ Unsuccessful ({hint})', pl: '✗ Nieudane ({hint})', es: '✗ Fallido ({hint})' },
  'record.eventEdit.seriousMistakeLabel': { en: 'Serious mistake', pl: 'Poważny błąd', es: 'Error grave' },
  'record.eventEdit.seriousMistakeHint': { en: 'flag this failure as a serious mistake', pl: 'oznacz tę porażkę jako poważny błąd', es: 'marca este fallo como un error grave' },
  'record.eventEdit.shotPlacementHint': {
    en: 'Shot placement — click to change where the ball went:',
    pl: 'Umiejscowienie strzału — kliknij, aby zmienić, gdzie poleciała piłka:',
    es: 'Ubicación del tiro — haz clic para cambiar a dónde fue el balón:',
  },
  'record.eventEdit.freezeFramePrefix': { en: 'Freeze frame (xG) — place the', pl: 'Klatka zamrożenia (xG) — ustaw', es: 'Imagen congelada (xG) — coloca' },
  'record.eventEdit.defendersBtn': { en: 'defenders ({count})', pl: 'obrońców ({count})', es: 'defensores ({count})' },
  'record.eventEdit.keeperWord': { en: 'keeper', pl: 'bramkarz', es: 'portero' },
  'record.eventEdit.shotPositionBtn': { en: 'shot position', pl: 'pozycję strzału', es: 'posición del tiro' },
  'record.eventEdit.lmbRmbHint': { en: '{lmb} places, {rmb} removes', pl: '{lmb} stawia, {rmb} usuwa', es: '{lmb} coloca, {rmb} elimina' },
  'record.eventEdit.passLinePrefix': { en: 'Pass line — click the pitch to move the', pl: 'Linia podania — kliknij boisko, aby przesunąć', es: 'Línea de pase — haz clic en el campo para mover' },
  'record.eventEdit.startBtn': { en: 'start', pl: 'początek', es: 'inicio' },
  'record.eventEdit.endBtn': { en: 'end', pl: 'koniec', es: 'fin' },
  'record.eventEdit.deleteEvent': { en: 'Delete event', pl: 'Usuń zdarzenie', es: 'Eliminar evento' },

  // --- record: EventTimeline ---
  'record.eventTimeline.heading': { en: 'Events', pl: 'Zdarzenia', es: 'Eventos' },
  'record.eventTimeline.ofTotal': { en: 'of {total}', pl: 'z {total}', es: 'de {total}' },
  'record.eventTimeline.last': { en: 'Last', pl: 'Ostatnie', es: 'Últimos' },
  'record.eventTimeline.enlargeTitle': { en: 'Open enlarged event browser', pl: 'Otwórz powiększoną przeglądarkę zdarzeń', es: 'Abrir explorador de eventos ampliado' },
  'record.eventTimeline.emptyNone': { en: 'Recorded events appear here.', pl: 'Tutaj pojawią się zarejestrowane zdarzenia.', es: 'Los eventos registrados aparecerán aquí.' },
  'record.eventTimeline.emptyFiltered': { en: 'No events match this filter.', pl: 'Żadne zdarzenia nie pasują do tego filtra.', es: 'Ningún evento coincide con este filtro.' },
  'record.eventTimeline.jumpTitle': { en: 'Jump to this moment', pl: 'Przejdź do tego momentu', es: 'Saltar a este momento' },
  'record.eventTimeline.allPlayers': { en: 'All players', pl: 'Wszyscy zawodnicy', es: 'Todos los jugadores' },
  'record.eventTimeline.actionCol': { en: 'Action', pl: 'Akcja', es: 'Acción' },
  'record.eventTimeline.allActions': { en: 'All actions', pl: 'Wszystkie akcje', es: 'Todas las acciones' },
  'record.eventTimeline.col.clock': { en: 'Clock', pl: 'Zegar', es: 'Reloj' },
  'record.eventTimeline.col.period': { en: 'Period', pl: 'Okres', es: 'Periodo' },
  'record.eventTimeline.col.secondPlayer': { en: 'Second player', pl: 'Drugi zawodnik', es: 'Segundo jugador' },
  'record.eventTimeline.col.detail': { en: 'Detail', pl: 'Szczegóły', es: 'Detalle' },
  'record.eventTimeline.col.info': { en: 'Info', pl: 'Info', es: 'Info' },
  'record.eventTimeline.emptyBrowser': { en: 'No events match these filters.', pl: 'Żadne zdarzenia nie pasują do tych filtrów.', es: 'Ningún evento coincide con estos filtros.' },

  // --- shared event description (describe.ts, EventTimeline) ---
  'describe.shot.missHigh': { en: 'high', pl: 'wysoko', es: 'alto' },
  'describe.shot.missWideLeft': { en: 'wide left', pl: 'szeroko w lewo', es: 'desviado a la izquierda' },
  'describe.shot.missWideRight': { en: 'wide right', pl: 'szeroko w prawo', es: 'desviado a la derecha' },
  'describe.shot.blocked': { en: 'blocked', pl: 'zablokowany', es: 'bloqueado' },
  'describe.shot.goal': { en: 'goal', pl: 'gol', es: 'gol' },
  'describe.shot.onTarget': { en: 'on target', pl: 'celny', es: 'a puerta' },
  'describe.shot.offTarget': { en: 'off target', pl: 'niecelny', es: 'fuera' },
  'describe.pass.outOfBounds': { en: 'out of bounds', pl: 'poza boiskiem', es: 'fuera del campo' },
  'describe.pass.intercepted': { en: 'intercepted', pl: 'przechwycone', es: 'interceptado' },
  'describe.pass.outOfBoundsLong': { en: 'ball out of bounds', pl: 'piłka poza boiskiem', es: 'balón fuera del campo' },
  'describe.mistake': { en: 'serious mistake', pl: 'poważny błąd', es: 'error grave' },

  // --- record: GoalModal ---
  'record.goalModal.heading': { en: 'Shot placement', pl: 'Umiejscowienie strzału', es: 'Ubicación del tiro' },
  'record.goalModal.savedOffBlocked': { en: 'saved / off target / blocked', pl: 'obronione / niecelne / zablokowane', es: 'parado / fuera / bloqueado' },
  'record.goalModal.hintPrefix': {
    en: 'Click where the ball went — inside the frame counts as on target, the surrounding margin as narrowly off. A save or a block will then ask for the opponent’s key.',
    pl: 'Kliknij, gdzie poleciała piłka — trafienie w ramkę liczy się jako celne, otaczający margines jako niecelne o mało. Obrona lub blok poprosi następnie o klawisz przeciwnika.',
    es: 'Haz clic en dónde fue el balón — dentro del marco cuenta como a puerta, el margen alrededor como fuera por poco. Una parada o un bloqueo pedirá después la tecla del rival.',
  },
  'record.goalModal.hintSuffix': { en: 'cancels.', pl: 'anuluje.', es: 'cancela.' },

  // --- record: GoalMouth ---
  'record.goalMouth.higher': { en: 'Higher (over everything)', pl: 'Wyżej (nad wszystkim)', es: 'Más alto (por encima de todo)' },
  'record.goalMouth.wider': { en: 'Wider', pl: 'Szerzej', es: 'Más ancho' },
  'record.goalMouth.ariaLabel': { en: 'Goal mouth — click where the ball went', pl: 'Bramka — kliknij, gdzie poleciała piłka', es: 'Boca de la portería — haz clic en dónde fue el balón' },
  'record.goalMouth.blocked': { en: 'Blocked (never reached the goal)', pl: 'Zablokowany (nie dotarł do bramki)', es: 'Bloqueado (no llegó a la portería)' },

  // --- record: PitchView ---
  'record.pitchView.ariaLabel': { en: 'Football pitch', pl: 'Boisko piłkarskie', es: 'Campo de fútbol' },

  // --- record: RecordPanel ---
  'record.recordPanel.backTitle': { en: 'Save & back to project list', pl: 'Zapisz i wróć do listy projektów', es: 'Guardar y volver a la lista de proyectos' },
  'record.recordPanel.undoBtn': { en: 'Undo', pl: 'Cofnij', es: 'Deshacer' },
  'record.recordPanel.undoTitle': { en: 'Undo (Ctrl+Z)', pl: 'Cofnij (Ctrl+Z)', es: 'Deshacer (Ctrl+Z)' },
  'record.recordPanel.redoTitle': { en: 'Redo (Ctrl+Shift+Z)', pl: 'Ponów (Ctrl+Shift+Z)', es: 'Rehacer (Ctrl+Shift+Z)' },
  'record.recordPanel.statsBtn': { en: 'Stats & export', pl: 'Statystyki i eksport', es: 'Estadísticas y exportar' },
  'record.recordPanel.helpTitle': { en: 'Keyboard shortcuts (?)', pl: 'Skróty klawiszowe (?)', es: 'Atajos de teclado (?)' },
  'record.recordPanel.possession.notRecorded': { en: 'Possession not recorded yet', pl: 'Posiadanie piłki jeszcze nie zarejestrowane', es: 'Posesión aún no registrada' },
  'record.recordPanel.help.heading': { en: 'Keyboard shortcuts', pl: 'Skróty klawiszowe', es: 'Atajos de teclado' },
  'record.recordPanel.help.playPause': { en: 'Play / pause', pl: 'Odtwórz / pauza', es: 'Reproducir / pausar' },
  'record.recordPanel.help.stepFrame': { en: 'Step one frame', pl: 'Krok o jedną klatkę', es: 'Avanzar un fotograma' },
  'record.recordPanel.help.jumpSeconds': { en: 'Jump {sec}s (Setup → Playback settings)', pl: 'Skok {sec}s (Ustawienia → Odtwarzanie)', es: 'Saltar {sec}s (Configuración → Ajustes de reproducción)' },
  'record.recordPanel.help.wheelOverVideo': { en: 'Wheel over video', pl: 'Kółko myszy nad wideo', es: 'Rueda sobre el video' },
  'record.recordPanel.help.playbackSpeed': { en: 'Playback speed — up faster, down slower', pl: 'Prędkość odtwarzania — w górę szybciej, w dół wolniej', es: 'Velocidad de reproducción — arriba más rápido, abajo más lento' },
  'record.recordPanel.help.selectPlayerTeam1': { en: 'Select player (team 1)', pl: 'Wybierz zawodnika (drużyna 1)', es: 'Seleccionar jugador (equipo 1)' },
  'record.recordPanel.help.shiftPlayerKeySuffix': { en: '+ player key', pl: '+ klawisz zawodnika', es: '+ tecla de jugador' },
  'record.recordPanel.help.selectPlayerTeam2': { en: 'Select player (team 2)', pl: 'Wybierz zawodnika (drużyna 2)', es: 'Seleccionar jugador (equipo 2)' },
  'record.recordPanel.help.selectAction': { en: 'Select action', pl: 'Wybierz akcję', es: 'Seleccionar acción' },
  'record.recordPanel.help.mmbM4M5': { en: '{mmb} / M4 / M5', pl: '{mmb} / M4 / M5', es: '{mmb} / M4 / M5' },
  'record.recordPanel.help.mouseBindHint': {
    en: 'Any player/action/possession key can also be bound to a mouse button (Setup) — left/right stay pitch-only',
    pl: 'Każdy klawisz zawodnika/akcji/posiadania można też przypisać do przycisku myszy (Ustawienia) — lewy/prawy pozostają tylko do boiska',
    es: 'Cualquier tecla de jugador/acción/posesión también se puede asignar a un botón del ratón (Configuración) — izquierdo/derecho quedan solo para el campo',
  },
  'record.recordPanel.help.lmbOnPitch': { en: '{lmb} on pitch', pl: '{lmb} na boisku', es: '{lmb} en el campo' },
  'record.recordPanel.help.rmbOnPitch': { en: '{rmb} on pitch', pl: '{rmb} na boisku', es: '{rmb} en el campo' },
  'record.recordPanel.help.placeSuccessful': { en: 'Place event — successful', pl: 'Umieść zdarzenie — udane', es: 'Colocar evento — exitoso' },
  'record.recordPanel.help.placeUnsuccessful': { en: 'Place event — unsuccessful', pl: 'Umieść zdarzenie — nieudane', es: 'Colocar evento — fallido' },
  'record.recordPanel.help.cancelDraft': { en: 'Cancel current event draft', pl: 'Anuluj bieżące zdarzenie w trakcie tworzenia', es: 'Cancelar el evento en curso' },
  'record.recordPanel.help.undoRedo': { en: 'Undo / redo event', pl: 'Cofnij / ponów zdarzenie', es: 'Deshacer / rehacer evento' },
  'record.recordPanel.help.possession': { en: 'Possession: {home} / {away} / out of play', pl: 'Posiadanie: {home} / {away} / poza grą', es: 'Posesión: {home} / {away} / fuera del campo' },
  'record.recordPanel.help.thisHelp': { en: 'This help', pl: 'Ta pomoc', es: 'Esta ayuda' },

  // --- record: ShotContextModal ---
  'record.shotContext.stage1': { en: 'Freeze frame 1/2 — defenders', pl: 'Klatka zamrożenia 1/2 — obrońcy', es: 'Imagen congelada 1/2 — defensores' },
  'record.shotContext.stage2': { en: 'Freeze frame 2/2 — goalkeeper', pl: 'Klatka zamrożenia 2/2 — bramkarz', es: 'Imagen congelada 2/2 — portero' },
  'record.shotContext.usedForXg': { en: 'used for the shot’s xG', pl: 'używane do xG tego strzału', es: 'usado para el xG del tiro' },
  'record.shotContext.hint1': {
    en: 'Click where the opposing outfield players were between the ball and the goal ({lmb} adds, {rmb} removes) — the keeper comes next.',
    pl: 'Kliknij, gdzie znajdowali się przeciwnicy z pola między piłką a bramką ({lmb} dodaje, {rmb} usuwa) — bramkarz będzie następny.',
    es: 'Haz clic en dónde estaban los jugadores de campo rivales entre el balón y la portería ({lmb} añade, {rmb} elimina) — el portero va después.',
  },
  'record.shotContext.hint2Prefix': {
    en: 'Click where the goalkeeper was (click again to correct). Skipping counts as an',
    pl: 'Kliknij, gdzie był bramkarz (kliknij ponownie, aby poprawić). Pominięcie liczy się jako',
    es: 'Haz clic en dónde estaba el portero (haz clic de nuevo para corregir). Omitir este paso cuenta como',
  },
  'record.shotContext.emptyNet': { en: 'empty net', pl: 'pusta bramka', es: 'portería vacía' },
  'record.shotContext.hint2Suffix': { en: 'for the shot’s xG.', pl: 'dla xG tego strzału.', es: 'para el xG del tiro.' },
  'record.shotContext.defendersPlaced': { en: 'Defenders placed: {count}', pl: 'Ustawionych obrońców: {count}', es: 'Defensores colocados: {count}' },
  'record.shotContext.keeperPlaced': { en: 'Keeper placed', pl: 'Bramkarz ustawiony', es: 'Portero colocado' },
  'record.shotContext.noKeeperPlaced': { en: 'No keeper placed', pl: 'Bramkarz nie ustawiony', es: 'Portero no colocado' },
  'record.shotContext.skip': { en: 'Skip', pl: 'Pomiń', es: 'Omitir' },
  'record.shotContext.nextGoalkeeper': { en: 'Next: goalkeeper →', pl: 'Dalej: bramkarz →', es: 'Siguiente: portero →' },
  'record.shotContext.done': { en: 'Done', pl: 'Gotowe', es: 'Listo' },
  'record.shotContext.skipEmptyNet': { en: 'Skip (empty net)', pl: 'Pomiń (pusta bramka)', es: 'Omitir (portería vacía)' },
  'record.shotContext.clear': { en: 'Clear', pl: 'Wyczyść', es: 'Borrar' },
  'record.shotContext.doneCheck': { en: 'Done ✓', pl: 'Gotowe ✓', es: 'Listo ✓' },

  // --- record: SquadChangesModal ---
  'record.squadChanges.heading': { en: 'Squad changes — {team}', pl: 'Zmiany w składzie — {team}', es: 'Cambios en el equipo — {team}' },
  'record.squadChanges.scrubHint': {
    en: 'Scrub the video to the moment it happened, then record it — the current match time ({clock}) is captured automatically.',
    pl: 'Przewiń wideo do momentu, w którym to się wydarzyło, a następnie zarejestruj — aktualny czas meczu ({clock}) zapisze się automatycznie.',
    es: 'Desplaza el video hasta el momento en que ocurrió y luego regístralo — el tiempo de partido actual ({clock}) se captura automáticamente.',
  },
  'record.squadChanges.setStartingXIFirst': {
    en: "Set this team's starting XI in Project settings first.",
    pl: 'Najpierw ustaw skład wyjściowy tej drużyny w Ustawieniach projektu.',
    es: 'Primero define el once inicial de este equipo en los ajustes del proyecto.',
  },
  'record.squadChanges.substitution': { en: 'Substitution', pl: 'Zmiana zawodnika', es: 'Sustitución' },
  'record.squadChanges.positionSwap': { en: 'Position swap', pl: 'Zamiana pozycji', es: 'Cambio de posición' },
  'record.squadChanges.comingOff': { en: 'Coming off', pl: 'Schodzi z boiska', es: 'Sale' },
  'record.squadChanges.onPitchPlaceholder': { en: '-- On-pitch player --', pl: '-- Zawodnik na boisku --', es: '-- Jugador en el campo --' },
  'record.squadChanges.comingOn': { en: 'Coming on', pl: 'Wchodzi na boisko', es: 'Entra' },
  'record.squadChanges.benchPlaceholder': { en: '-- Bench player --', pl: '-- Zawodnik z ławki --', es: '-- Jugador del banquillo --' },
  'record.squadChanges.noBench': { en: 'No bench players to bring on.', pl: 'Brak zawodników na ławce do wprowadzenia.', es: 'No hay jugadores en el banquillo para hacer entrar.' },
  'record.squadChanges.playerA': { en: 'Player A', pl: 'Zawodnik A', es: 'Jugador A' },
  'record.squadChanges.playerB': { en: 'Player B', pl: 'Zawodnik B', es: 'Jugador B' },
  'record.squadChanges.recordAt': { en: 'Record at {clock}', pl: 'Zarejestruj o {clock}', es: 'Registrar a los {clock}' },
  'record.squadChanges.history': { en: 'History', pl: 'Historia', es: 'Historial' },
  'record.squadChanges.noneRecorded': { en: 'No squad changes recorded yet.', pl: 'Nie zarejestrowano jeszcze żadnych zmian w składzie.', es: 'Aún no se han registrado cambios en el equipo.' },
  'record.squadChanges.subLog': { en: 'Sub: {out} → {in}', pl: 'Zmiana: {out} → {in}', es: 'Sust.: {out} → {in}' },
  'record.squadChanges.swapLog': { en: 'Swap: {a} ↔ {b}', pl: 'Zamiana: {a} ↔ {b}', es: 'Cambio: {a} ↔ {b}' },
  'record.squadChanges.unknownPlayer': { en: '(unknown)', pl: '(nieznany)', es: '(desconocido)' },
  'record.squadChanges.overrideLabel': { en: 'Real time override (m:ss, optional)', pl: 'Rzeczywisty czas (m:ss, opcjonalnie)', es: 'Ajuste manual del tiempo real (m:ss, opcional)' },
  'record.squadChanges.overrideHint': {
    en: "Leave blank to use the scrubbed video position above. Fill in if you know the real match time was different (e.g. this change happened during an untaped gap).",
    pl: 'Zostaw puste, żeby użyć powyższej pozycji wideo. Wypełnij, jeśli znasz inny rzeczywisty czas meczu (np. ta zmiana zaszła w luce bez nagrania).',
    es: 'Déjalo en blanco para usar la posición del video de arriba. Rellénalo si sabes que el tiempo real del partido fue distinto (p. ej. este cambio ocurrió durante una interrupción sin grabar).',
  },
  'record.squadChanges.badOverride': {
    en: 'Real time override must be in m:ss format (e.g. 47:00)',
    pl: 'Rzeczywisty czas musi być w formacie m:ss (np. 47:00)',
    es: 'El ajuste manual del tiempo real debe tener el formato m:ss (p. ej. 47:00)',
  },
  'record.squadChanges.overrideBadgeTitle': {
    en: 'Manually overridden real match time',
    pl: 'Ręcznie ustawiony rzeczywisty czas meczu',
    es: 'Tiempo real de partido ajustado manualmente',
  },

  // --- record: SquadPanel ---
  'record.squadPanel.attackingTitle': { en: 'Attacking {dir} this period', pl: 'Atakuje {dir} w tym okresie', es: 'Ataca hacia {dir} en este periodo' },
  'record.squadPanel.right': { en: 'right', pl: 'w prawo', es: 'la derecha' },
  'record.squadPanel.left': { en: 'left', pl: 'w lewo', es: 'la izquierda' },
  'record.squadPanel.subsTitle': { en: 'Substitutions & position swaps', pl: 'Zmiany i zamiany pozycji', es: 'Sustituciones y cambios de posición' },

  // --- record: VideoPlayer ---
  'record.videoPlayer.playPauseTitle': { en: 'Play/pause (Space)', pl: 'Odtwórz/pauza (Spacja)', es: 'Reproducir/pausar (Espacio)' },
  'record.videoPlayer.prevFrameTitle': { en: 'Previous frame (←)', pl: 'Poprzednia klatka (←)', es: 'Fotograma anterior (←)' },
  'record.videoPlayer.nextFrameTitle': { en: 'Next frame (→)', pl: 'Następna klatka (→)', es: 'Fotograma siguiente (→)' },
  'record.videoPlayer.matchClockPrefix': { en: 'match', pl: 'mecz', es: 'partido' },
  'record.videoPlayer.speedResetTitle': { en: 'Playback speed — click to reset to 1×', pl: 'Prędkość odtwarzania — kliknij, aby zresetować do 1×', es: 'Velocidad de reproducción — haz clic para restablecer a 1×' },
  'record.videoPlayer.speedTitle': { en: 'Playback speed', pl: 'Prędkość odtwarzania', es: 'Velocidad de reproducción' },
  'record.videoPlayer.positionAriaLabel': { en: 'Video position', pl: 'Pozycja wideo', es: 'Posición del video' },
  'record.videoPlayer.notAvailable': { en: '"{name}" is not available.', pl: '„{name}” jest niedostępny.', es: '«{name}» no está disponible.' },
  'record.videoPlayer.noneSelected': { en: 'No video selected.', pl: 'Nie wybrano wideo.', es: 'No hay ningún video seleccionado.' },
  'record.videoPlayer.locateFile': { en: 'Locate file…', pl: 'Zlokalizuj plik…', es: 'Localizar archivo…' },

  // --- record: YouTubePlayer ---
  'record.youtubePlayer.embedNotAllowed': {
    en: 'The owner of this video does not allow embedding it outside YouTube.',
    pl: 'Właściciel tego filmu nie zezwala na jego osadzanie poza YouTube.',
    es: 'El dueño de este video no permite incrustarlo fuera de YouTube.',
  },
  'record.youtubePlayer.unavailable': { en: 'This video is unavailable (removed or private).', pl: 'Ten film jest niedostępny (usunięty lub prywatny).', es: 'Este video no está disponible (eliminado o privado).' },
  'record.youtubePlayer.playbackError': { en: 'YouTube playback error.', pl: 'Błąd odtwarzania YouTube.', es: 'Error de reproducción de YouTube.' },
  'record.youtubePlayer.toggleAriaLabel': { en: 'Toggle playback', pl: 'Przełącz odtwarzanie', es: 'Alternar reproducción' },
  'record.youtubePlayer.loading': { en: 'Loading YouTube player…', pl: 'Wczytywanie odtwarzacza YouTube…', es: 'Cargando reproductor de YouTube…' },

  // --- stats: StatsView ---
  'stats.backToRecording': { en: '← Back to recording', pl: '← Wróć do nagrywania', es: '← Volver a grabar' },
  'stats.exportLabel': { en: 'Export:', pl: 'Eksport:', es: 'Exportar:' },
  'stats.export.playersCsv': { en: 'Players CSV', pl: 'CSV zawodników', es: 'CSV de jugadores' },
  'stats.export.teamsCsv': { en: 'Teams CSV', pl: 'CSV drużyn', es: 'CSV de equipos' },
  'stats.export.eventsCsv': { en: 'Events CSV', pl: 'CSV zdarzeń', es: 'CSV de eventos' },
  'stats.export.squadChangesCsv': { en: 'Squad changes CSV', pl: 'CSV zmian w składzie', es: 'CSV de cambios en el equipo' },
  'stats.export.possessionCsv': { en: 'Possession CSV', pl: 'CSV posiadania piłki', es: 'CSV de posesión' },
  'stats.export.excel': { en: 'Excel', pl: 'Excel', es: 'Excel' },
  'stats.export.json': { en: 'JSON', pl: 'JSON', es: 'JSON' },
  'stats.possession.heading': { en: 'Possession', pl: 'Posiadanie piłki', es: 'Posesión' },
  'stats.possession.none': { en: 'No possession recorded yet.', pl: 'Posiadanie piłki jeszcze nie zarejestrowane.', es: 'Posesión aún no registrada.' },
  'stats.possession.effectivePlaytime': { en: 'Effective playtime {t}', pl: 'Efektywny czas gry {t}', es: 'Tiempo de juego efectivo {t}' },
  'stats.possession.outOfPlay': { en: '· Out of play {t}', pl: '· Poza grą {t}', es: '· Fuera del campo {t}' },
  'stats.table.player': { en: 'Player', pl: 'Zawodnik', es: 'Jugador' },
  'stats.table.pos': { en: 'Pos', pl: 'Poz.', es: 'Pos' },
  'stats.table.passes': { en: 'Passes', pl: 'Podania', es: 'Pases' },
  'stats.table.passesTitle': { en: 'completed / attempted', pl: 'ukończone / próby', es: 'completados / intentados' },
  'stats.table.passPct': { en: 'Pass %', pl: 'Podania %', es: 'Pases %' },
  'stats.table.key': { en: 'Key', pl: 'Kluczowe', es: 'Clave' },
  'stats.table.keyTitle': { en: 'key passes (chance-creating; included in Passes)', pl: 'kluczowe podania (kreujące sytuacje; wliczone w Podania)', es: 'pases clave (crean ocasión; incluidos en Pases)' },
  'stats.table.prog': { en: 'Prog.', pl: 'Progr.', es: 'Prog.' },
  'stats.table.progTitle': { en: "passes ending closer to the opponent's goal (completed / attempted)", pl: 'podania kończące się bliżej bramki przeciwnika (ukończone / próby)', es: 'pases que terminan más cerca de la portería rival (completados / intentados)' },
  'stats.table.long': { en: 'Long', pl: 'Długie', es: 'Largos' },
  'stats.table.longTitle': { en: 'passes of 30 m or more (completed / attempted)', pl: 'podania na 30 m lub więcej (ukończone / próby)', es: 'pases de 30 m o más (completados / intentados)' },
  'stats.table.xt': { en: 'xT', pl: 'xT', es: 'xT' },
  'stats.table.xtTitle': {
    en: 'expected threat: sum of zone-value deltas of completed passes (can be negative)',
    pl: 'oczekiwane zagrożenie: suma zmian wartości stref ukończonych podań (może być ujemna)',
    es: 'amenaza esperada: suma de las variaciones de valor de zona de los pases completados (puede ser negativa)',
  },
  'stats.table.goals': { en: 'Goals', pl: 'Gole', es: 'Goles' },
  'stats.table.onTgt': { en: 'On tgt', pl: 'Celne', es: 'A puerta' },
  'stats.table.onTgtTitle': { en: 'shots on target (goals included)', pl: 'strzały celne (gole wliczone)', es: 'tiros a puerta (goles incluidos)' },
  'stats.table.shots': { en: 'Shots', pl: 'Strzały', es: 'Tiros' },
  'stats.table.shotsTitle': { en: 'total shots', pl: 'wszystkie strzały', es: 'tiros totales' },
  'stats.table.xg': { en: 'xG', pl: 'xG', es: 'xG' },
  'stats.table.xgTitle': { en: 'expected goals: sum over all shots', pl: 'oczekiwane gole: suma po wszystkich strzałach', es: 'goles esperados: suma de todos los tiros' },
  'stats.table.grdDuels': { en: 'Grd duels', pl: 'Poj. naz.', es: 'Duelos terr.' },
  'stats.table.grdDuelsTitle': { en: 'won / contested (both players in a duel)', pl: 'wygrane / rozegrane (obaj zawodnicy w pojedynku)', es: 'ganados / disputados (ambos jugadores en un duelo)' },
  'stats.table.dribbles': { en: 'Dribbles', pl: 'Dryblingi', es: 'Regates' },
  'stats.table.dribblesTitle': { en: 'take-ons won / attempted', pl: 'wygrane / próby minięcia', es: 'regates ganados / intentados' },
  'stats.table.tackles': { en: 'Tackles', pl: 'Odbiory', es: 'Entradas' },
  'stats.table.tacklesTitle': { en: 'won / attempted', pl: 'wygrane / próby', es: 'ganadas / intentadas' },
  'stats.table.aerials': { en: 'Aerials', pl: 'Poj. gór.', es: 'Duelos aér.' },
  'stats.table.aerialsTitle': { en: 'won / contested', pl: 'wygrane / rozegrane', es: 'ganados / disputados' },
  'stats.table.int': { en: 'Int', pl: 'Przech.', es: 'Int.' },
  'stats.table.clr': { en: 'Clr', pl: 'Wyb.', es: 'Desp.' },
  'stats.table.saves': { en: 'Saves', pl: 'Obrony', es: 'Paradas' },
  'stats.table.blk': { en: 'Blk', pl: 'Blok.', es: 'Bloq.' },
  'stats.table.trn': { en: 'Trn', pl: 'Str.', es: 'Pérd.' },
  'stats.table.trnTitle': { en: 'failed passes + lost dribbles + manual turnovers', pl: 'nieudane podania + przegrane dryblingi + ręczne straty', es: 'pases fallidos + regates perdidos + pérdidas manuales' },
  'stats.table.mist': { en: 'Mist', pl: 'Błędy', es: 'Err.' },
  'stats.table.mistTitle': { en: 'failures flagged as serious mistakes', pl: 'porażki oznaczone jako poważne błędy', es: 'fallos marcados como errores graves' },
  'stats.table.fouls': { en: 'Fouls', pl: 'Faule', es: 'Faltas' },
  'stats.table.fouled': { en: 'Fouled', pl: 'Sfaulowany', es: 'Recibidas' },
  'stats.table.offs': { en: 'Offs', pl: 'Spal.', es: 'F.J.' },
  'stats.table.teamTotal': { en: 'Team total', pl: 'Suma drużyny', es: 'Total del equipo' },
  'stats.headToHeadHeading': { en: 'Head-to-head comparison', pl: 'Porównanie zawodników', es: 'Comparación cara a cara' },
  'stats.maps.heading': { en: 'Maps', pl: 'Mapy', es: 'Mapas' },
  'stats.maps.shots': { en: 'Shots', pl: 'Strzały', es: 'Tiros' },
  'stats.maps.passes': { en: 'Passes', pl: 'Podania', es: 'Pases' },
  'stats.maps.normalizedHint': { en: 'Both teams normalized to attack →', pl: 'Obie drużyny znormalizowane do ataku →', es: 'Ambos equipos normalizados atacando →' },
  'stats.playerMap.heading': { en: 'Player map', pl: 'Mapa zawodnika', es: 'Mapa del jugador' },
  'stats.playerMap.choosePlaceholder': { en: '(choose a player)', pl: '(wybierz zawodnika)', es: '(elige un jugador)' },
  'stats.playerMap.allActions': { en: 'All actions', pl: 'Wszystkie akcje', es: 'Todas las acciones' },
  'stats.playerMap.eventsNormalized': { en: '{count} events, normalized to attack →', pl: '{count} zdarzeń, znormalizowane do ataku →', es: '{count} eventos, normalizados atacando →' },

  // --- stats: HeadToHead ---
  'stats.headToHead.player1': { en: '-- Player 1 --', pl: '-- Zawodnik 1 --', es: '-- Jugador 1 --' },
  'stats.headToHead.player2': { en: '-- Player 2 --', pl: '-- Zawodnik 2 --', es: '-- Jugador 2 --' },
  'stats.headToHead.vs': { en: 'vs', pl: 'vs', es: 'vs' },
  'stats.headToHead.gkComparison': { en: 'Goalkeeper comparison', pl: 'Porównanie bramkarzy', es: 'Comparación de porteros' },
  'stats.headToHead.selectPrompt': { en: 'Select two players above to compare their profiles.', pl: 'Wybierz dwóch zawodników powyżej, aby porównać ich profile.', es: 'Selecciona dos jugadores arriba para comparar sus perfiles.' },
  'stats.headToHead.metricCol': { en: 'Metric', pl: 'Statystyka', es: 'Estadística' },
  'stats.headToHead.radarAriaLabel': { en: 'Head-to-head radar chart', pl: 'Wykres radarowy porównania', es: 'Gráfico radar de comparación' },

  // --- stats: radar metric labels (lib/stats/headToHead.ts) ---
  'stats.metric.passes': { en: 'Passes', pl: 'Podania', es: 'Pases' },
  'stats.metric.keyPasses': { en: 'Key passes', pl: 'Kluczowe podania', es: 'Pases clave' },
  'stats.metric.progPasses': { en: 'Prog. passes', pl: 'Podania progresywne', es: 'Pases prog.' },
  'stats.metric.shots': { en: 'Shots', pl: 'Strzały', es: 'Tiros' },
  'stats.metric.groundDuels': { en: 'Ground duels', pl: 'Pojedynki naziemne', es: 'Duelos terrestres' },
  'stats.metric.dribbles': { en: 'Dribbles', pl: 'Dryblingi', es: 'Regates' },
  'stats.metric.tackles': { en: 'Tackles', pl: 'Odbiory', es: 'Entradas' },
  'stats.metric.interceptions': { en: 'Interceptions', pl: 'Przechwyty', es: 'Intercepciones' },
  'stats.metric.clearances': { en: 'Clearances', pl: 'Wybicia', es: 'Despejes' },
  'stats.metric.turnovers': { en: 'Turnovers', pl: 'Straty', es: 'Pérdidas' },
  'stats.metric.fouls': { en: 'Fouls', pl: 'Faule', es: 'Faltas' },
  'stats.metric.fouled': { en: 'Fouled', pl: 'Sfaulowany', es: 'Recibidas' },
  'stats.metric.longPasses': { en: 'Long passes', pl: 'Długie podania', es: 'Pases largos' },
  'stats.metric.saves': { en: 'Saves', pl: 'Obrony', es: 'Paradas' },
  'stats.metric.blocks': { en: 'Blocks', pl: 'Bloki', es: 'Bloqueos' },
} satisfies Record<string, Entry>;

export type TranslationKey = keyof typeof dict;

/** Look up a UI string in the current locale, substituting any `{var}` placeholders. */
export function t(key: TranslationKey, vars?: Record<string, string | number>): string {
  const entry = dict[key];
  let str: string = entry[i18n.locale];
  if (vars) {
    for (const [k, v] of Object.entries(vars)) str = str.replaceAll(`{${k}}`, String(v));
  }
  return str;
}
