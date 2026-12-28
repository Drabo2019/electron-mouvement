var e=`---
tags: [guide, m6, pt]
---
# Guia de publicação: Android, iOS, PWA

Tradução de [[Guide-Publication-Stores]].

> **Estado a 12/12/2026: nada do que se segue foi executado de ponta a ponta.** Só a PWA está pronta ([[09-Roadmap]], «Estado do M6»). O SDK Android não está instalado no posto de trabalho, não há Mac nem conta Apple, e nenhum aparelho de gama baixa serviu de teste. Os comandos abaixo devem ser validados na primeira tentativa; as diferenças serão registadas aqui.

## 1. Escolher o canal
| Canal | Material necessário | USB / Bluetooth a partir da aplicação | Custo |
|---|---|---|---|
| **PWA** (ligação) | nenhum | sim no PC e no Android Chrome | alojamento estático |
| **Android, invólucro Chrome (TWA)** | endereço HTTPS público | sim (é o Chrome que corre) | 25 $ uma vez (Google Play) |
| **Android, Capacitor (WebView)** | Android Studio | **não, tanto quanto sabemos**: a WebView não expõe Web Serial nem Web Bluetooth, seriam necessários plugins nativos (a confirmar num aparelho) | 25 $ uma vez |
| **iOS** | Mac + Xcode, conta Apple | não a partir do navegador; prever um plugin BLE nativo | 99 $ por ano |

Recomendação: **PWA primeiro**, depois **TWA** para Android. O Capacitor só se justifica se se quiserem funções nativas (plugins BLE ou USB). O [[Guide-Installation]] original propunha o Capacitor sem mencionar este limite.

## 2. Pré-requisitos comuns
1. PWA alojada em HTTPS (ver [[Guide-Installation]], parte C).
2. \`npm run build\` passa (orçamento ≤ 300 KB gz) e \`npm test\` passa.
3. Ícones PNG 192, 512 e maskable presentes (feito).
4. Identificador da aplicação: \`app.electronmouvement\` (a confirmar, não pode ser alterado após a publicação).

## 3. Android, invólucro Chrome (TWA) com Bubblewrap
Requisitos: Node ≥ 20, Java 17 ou superior (o Java 24 está no posto de trabalho), SDK Android (o Bubblewrap pode descarregá-lo).
\`\`\`powershell
npm i -g @bubblewrap/cli
mkdir twa ; cd twa
bubblewrap init --manifest https://<endereço>/manifest.webmanifest
bubblewrap build        # produz app-release-bundle.aab e app-release-signed.apk
\`\`\`
1. O Bubblewrap cria uma **chave de assinatura**: guardá-la fora do repositório (nunca a enviar por commit); perdê-la impede qualquer atualização.
2. Ligar a aplicação ao site: publicar \`/.well-known/assetlinks.json\` com a impressão digital SHA-256 da chave (o Bubblewrap mostra-a). Sem este ficheiro, a barra de endereço do Chrome continua visível.
3. Testar o \`.apk\` assinado num telemóvel (parte 6) e depois enviar o \`.aab\` para o Google Play.

## 4. Android, Capacitor (se forem necessárias funções nativas)
\`\`\`powershell
cd app
npm i @capacitor/core @capacitor/cli @capacitor/android
npx cap init "Electro-Labor" app.electronmouvement --web-dir dist
npm run build
npx cap add android
npx cap sync
npx cap open android      # Android Studio: Build ▸ Generate Signed Bundle / APK
\`\`\`
- A aplicação fica então numa WebView: **verificar primeiro** se a ponte série e Bluetooth funciona. Se não, juntar plugins nativos antes de publicar.
- Service worker: funciona numa WebView em \`https://\`; com o esquema \`capacitor://\` é preciso validá-lo.

## 5. iOS (TestFlight)
Um Mac com Xcode e uma conta Apple Developer (99 $ por ano) são indispensáveis.
\`\`\`bash
cd app
npm i @capacitor/ios
npx cap add ios
npm run build && npx cap sync ios
npx cap open ios          # Xcode: Product ▸ Archive ▸ Distribute App ▸ TestFlight
\`\`\`
- TestFlight: adicionar testadores (até 10 000) por e-mail ou ligação pública; a primeira versão passa por uma revisão da Apple.
- Sem Mac: ficar na PWA («Adicionar ao ecrã principal»). Limite: nenhum acesso a USB ou Bluetooth a partir do Safari.
- A Apple recusa por vezes aplicações que são apenas um site embalado: prever pelo menos uma função nativa ou offline documentada.

## 6. Teste num aparelho de gama baixa (critério de validação do M6)
Aparelho visado: Android com 2 GB de memória ou menos.
- [ ] Instalação a partir da ligação (PWA) ou do \`.apk\`, tamanho da instalação anotado.
- [ ] Primeiro arranque com 4G fraco: tempo até o texto e os botões serem utilizáveis.
- [ ] O **modo leve ativa-se sozinho** (⚡ marcado) e o ecrã inicial mostra o ESP32 plano.
- [ ] Modo avião depois de uma primeira visita: a aplicação abre e um circuito simples pode ser simulado.
- [ ] Placa ESP32 ligada em OTG: detetada, monitor série e envio de um programa.
- [ ] Abrir o editor de esquemas, arrastar uma peça, lançar uma simulação: sem bloqueio visível.
- [ ] Anotar: modelo, versão do Android, navegador, tempos medidos, qualquer diferença em relação a este guia.

## 7. Publicação e atualizações
- **PWA**: voltar a implementar \`app/dist\`; os aparelhos recebem a nova versão no arranque seguinte.
- **Google Play**: criar a ficha (título, descrição, capturas, política de privacidade), enviar o \`.aab\`, passar primeiro por um teste interno ou fechado.
- **App Store / TestFlight**: ficha no App Store Connect, build enviado a partir do Xcode.
- **Versão**: aumentar o número de versão a cada envio (a loja recusa um número já usado).
- **Licenças**: a página Licenças da aplicação e \`licences.txt\` devem acompanhar cada publicação ([[01-Licences-et-droits]]).

## 8. Por fazer
Validar o caminho Android (TWA), medir num aparelho de gama baixa real, decidir um endereço de alojamento público e depois avaliar o iOS (Mac e conta Apple necessários).
`;export{e as default};