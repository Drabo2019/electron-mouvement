// Page web servie par un ESP32 : aperçu isolé, et programmes qui la servent sur la vraie carte (Wi-Fi créé par la carte).
export const DEFAULT_PAGE = `<!doctype html>
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Mon ESP32</title>
<style>
  body { font-family: sans-serif; text-align: center; margin: 2rem; }
  h1 { color: #e8590c; }
</style>
<h1>Bonjour !</h1>
<p>Cette page est servie par mon ESP32.</p>
`;
const SSID = 'ESP32-Atelier', PASSWORD = 'atelier1234'; // WPA2 demande 8 caractères au moins

// La page vient parfois d'un fichier importé : aucun script (cadre « sandbox ») et aucune requête vers l'extérieur.
export const previewDoc = (html: string) => `<!doctype html><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; img-src data:">${html}`;

export function arduinoServer(html: string): string {
  let end = 'HTML'; for (let i = 0; html.includes(`)${end}"`); i++) end = `HTML${i}`; // la page ne doit pas fermer le texte brut
  return `// ESP32 : crée un réseau Wi-Fi et sert la page. Connectez-vous au réseau, puis ouvrez http://192.168.4.1
#include <WiFi.h>
#include <WebServer.h>

const char* SSID = "${SSID}";
const char* PASSWORD = "${PASSWORD}"; // à changer (8 caractères au moins)

const char PAGE[] PROGMEM = R"${end}(${html})${end}";

WebServer server(80);

void setup() {
  Serial.begin(115200);
  WiFi.softAP(SSID, PASSWORD);
  server.on("/", []() { server.send_P(200, "text/html; charset=utf-8", PAGE); });
  server.begin();
  Serial.println(WiFi.softAPIP());
}

void loop() {
  server.handleClient();
}
`;
}

export function pythonServer(html: string): string {
  // un texte JSON est aussi un texte Python valide
  return `# ESP32 : cree un reseau Wi-Fi et sert la page. Connectez-vous au reseau, puis ouvrez http://192.168.4.1
import network
import socket

SSID = "${SSID}"
PASSWORD = "${PASSWORD}"  # a changer (8 caracteres au moins)
PAGE = ${JSON.stringify(html)}

ap = network.WLAN(network.AP_IF)
ap.active(True)
ap.config(essid=SSID, password=PASSWORD, authmode=network.AUTH_WPA_WPA2_PSK)

server = socket.socket()
server.setsockopt(socket.SOL_SOCKET, socket.SO_REUSEADDR, 1)
server.bind(("0.0.0.0", 80))
server.listen(2)
print("http://" + ap.ifconfig()[0])

while True:
    client, _ = server.accept()
    client.settimeout(3)
    try:
        client.recv(1024)
        client.sendall(b"HTTP/1.0 200 OK\\r\\nContent-Type: text/html; charset=utf-8\\r\\n\\r\\n")
        client.sendall(PAGE.encode())
    except OSError:
        pass
    client.close()
`;
}
