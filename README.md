# Argos SAR 🛰️🚁🛸

Piattaforma Avanzata per l'Analisi Tattica e Cromatica di Immagini SAR (Search and Rescue) per la Protezione Civile.

Argos è un'applicazione web client-side leggera e potente progettata per supportare le operazioni di ricerca e soccorso sul campo. Grazie all'elaborazione eseguita interamente nel browser dell'utente, garantisce la massima riservatezza dei dati e nessun carico sul server.

---

## 🌟 Funzionalità Principali

*   🧠 **Rilevamento Target con Intelligenza Artificiale:** Analisi locale di immagini singole o massive per identificare persone, imbarcazioni, tende/rifugi, zaini e animali sfruttando modelli di computer vision (Tensorflow.js / Coco-SSD).
*   🎨 **Ricerca Colore Tattica (Rescue Target):** Algoritmo cromotattico per rilevare abbigliamento o attrezzatura ad alta visibilità (es. giacche arancioni o tende rosse) con tolleranza regolabile.
*   📍 **Mappa Tattica Interattiva (Leaflet):**
    *   Posizionamento automatico dei ritrovamenti tramite estrazione metadati EXIF GPS.
    *   Generazione di mappe di densità (Heatmap).
    *   Ricostruzione e tracciamento del percorso di volo del drone.
*   🌡️ **Analisi Termica Avanzata:** Simulazione e filtraggio termico delle immagini in modalità *White-Hot* e *Ironbow* per individuare firme termiche.
*   🔴 **Ponte Drone / Live Stream:** Integrazione con stream HLS (.m3u8) e ponte di trasmissione RTMP locale (tramite MediaMTX) per l'analisi real-time dei flussi video del drone.
*   🛰️ **Laboratorio Geomatica & 3D (Three.js):**
    *   Allineamento e stitching per la generazione di ortomosaici 2D.
    *   Estrazione di modelli di elevazione superficiale (DSM) e del terreno (DTM).
    *   Visualizzatore 3D tattico interattivo con estrusione della mesh di terreno.
*   🔊 **Feedback Multimediale:** Segnali acustici e sintesi vocale AI per allarmi in tempo reale sui target individuati.

---

## 🛠️ Tecnologie Utilizzate

*   **Frontend:** HTML5, CSS3 (Custom Design con supporto Dark/Light Mode), JavaScript ES6.
*   **AI Engine:** Tensorflow.js & Coco-SSD model.
*   **Mappe:** Leaflet.js & Leaflet.heat plugin.
*   **Modellazione 3D:** Three.js.
*   **Streaming & Metadata:** Hls.js & Exif-js.

---

## 🚀 Installazione e Pubblicazione

Essendo un'applicazione statica senza backend, non richiede installazione:

1.  **Uso Locale:** Apri il file `index.html` in un qualsiasi browser moderno (consigliato Chrome/Edge per abilitare le funzionalità di Directory Picker).
2.  **Pubblicazione su GitHub Pages:**
    *   Carica tutti i file del progetto in un repository pubblico su GitHub.
    *   Vai in *Settings* -> *Pages* e attiva il deploy dal branch `main` (cartella root `/`).
    *   Il sito sarà raggiungibile online all'indirizzo `https://tuo-utente.github.io/nome-repo/`.
