# Galerows Web • 19 a 29 de dezembro de 2026

Meta de lançamento em 28/12, com 29/12 reservado para correções. Escopo técnico no [plano da PWA](planejamento-web-pwa.md). Os dez jogos locais são a prioridade. A meta adicional é liberar os três jogos em sala entre navegadores e PWAs, exclusivamente na rede local. A integração com os binários nativos fica para outro ciclo.

## Retomada no próximo chat

**Situação em 20/12/2026 — W3 desktop e as três ressalvas de W1 aprovadas pelo Executor A. W4 em QA independente. W5-01 corrigida localmente, aguardando nova homologação.** W2 comprovou o transporte desktop, mas a restrição LAN segue inconclusiva. W6 bloqueada e salas web ocultas. W7 limitada ao preflight local. Instalações físicas pendentes. Sem publicação, mudança de DNS ou Pages.

Usar apenas a branch existente `feat/web-pwa-20261219` para todas as etapas. Não criar outra branch ou área de trabalho. Entrar diretamente na pasta abaixo, mesmo se o chat abrir na raiz original. Preservar as alterações locais da raiz e o trabalho iOS. A cópia de referência do plano fica nesta pasta web.

```sh
cd /Users/renanxavier/Documents/GitHub/galerows/.worktrees/web-pwa-20261219
git status --short --branch
git log -1 --oneline
```

### Roteiro de referência de W1

1. Conferir [entrada](../src/main.tsx), [seleção de modo](../src/app/appMode.ts), [testes atuais](../src/app/appMode.test.ts), [landing](../src/features/landing/LandingPage.tsx), [aplicativo](../src/app/App.tsx) e [rotas](../src/app/routes.tsx). Em W0 a produção web abria apenas a landing. A prévia de desenvolvimento usa `VITE_APP_PREVIEW=1 npm run dev`.
2. Manter a landing na raiz. Testar **Jogar agora** em produção, acesso direto a `#/jogar`, atualização, voltar, âncoras da landing e caminhos de imagens nas duas bases. A entrada anterior escolhia o componente uma vez. Tratar também a mudança de fragmento com a página já aberta. Preservar a abertura nativa e manter diagnósticos fora da versão pública.
3. Repetir os comandos abaixo na pasta web. Conferir cada compilação com `npm run preview` antes de gerar a próxima. A compilação inclui 26 testes de conteúdo na base W0. Os três arquivos selecionados somavam outros 11 testes em W0. A suíte completa está prevista para W7.

```sh
npm test -- src/app/appMode.test.ts src/features/games/gameModes.registry.test.ts src/features/multiplayer/threeGamesRoomIntegration.test.ts
npm run build -- --base=/Galerows/
npm run build -- --base=/
```

4. Preparar o ensaio de pareamento por QR para W2 sem incluir a página experimental na distribuição. Ao finalizar cada etapa, atualizar este documento com a data, o resultado, os testes executados, as pendências e a próxima ação. O [fluxo do Pages](../.github/workflows/deploy-pages.yml) publica ao enviar mudanças à main. Manter as etapas de desenvolvimento locais até a decisão de publicação.

## Cronograma proposto

| Data | Entrega | Critério para concluir |
| --- | --- | --- |
| 19/12 | W0 • Base isolada, concluída | Versão 1.0.9 compilada e testes de referência registrados abaixo |
| 20/12 | W1 • Landing e catálogo web | Jogar agora abre o catálogo. Recarregar rotas funciona na raiz e em /Galerows/. Entrada nativa preservada. Preparar ensaio WebRTC em página de teste isolada |
| 21/12 | W2 • Decisão sobre rede local | Testar dois aparelhos reais com Chrome Android e Safari iPhone, alternar anfitrião, sem internet nem sinalização externa. Parear, trocar mensagens e reconectar. Avaliar restrição à LAN conforme protocolo abaixo |
| 22/12 | W3 • Instalação e endereço | Definir endereço de produção. Validar HTTPS, manifesto, ícone, instalação ou instruções e abertura no catálogo em ambos os sistemas |
| 23/12 | W4 • Offline | Primeiro preparo completo, depois abertura a frio em modo avião. Validar arquivos sob demanda, persistência e aviso de atualização |
| 24–25/12 | W5 • Validação local e margem | Completar os dez jogos conforme matriz do plano. Corrigir regressões. Se W2 passar, integrar Impostor com três participantes |
| 26/12 | W6 • Salas condicionais | Se Impostor passar, adicionar Pista Única e Cidade Dorme. Senão, priorizar problemas locais e manter salas ocultas |
| 27/12 | W7 • Candidato final | Congelar funcionalidades. Rodar suíte, build, teste offline e instalação limpa. Para LAN, completar três jogos consecutivos com quatro pessoas em aparelhos mistos, conferir placar, privacidade, reconexão e suspensão |
| 28/12 | W8 • Lançamento previsto | Publicar só após aprovação. Conferir em produção instalação nova, atualização, jogo offline e modo local liberado. Guardar artefato anterior para reversão |
| 29/12 | W9 • Reserva | Corrigir bloqueios, repetir testes afetados ou reverter. Sem funcionalidades novas |

## Decisões e evidências

- W0 concluída em 19/12 na branch feat/web-pwa-20261219, criada a partir da main 3b35914. npm ci e npm run build -- --base=/Galerows/ passaram. Foram 26 testes de conteúdo e 11 de appMode, gameModes.registry e threeGamesRoomIntegration. A versão de referência ainda abre a landing em produção.
- W2 começa com um resultado preliminar de Safari simulado e Chrome desktop no mesmo Mac, usando sinalização temporária local. Não comprova interoperabilidade física. Reservar dois aparelhos para 21/12 e quatro para 27/12, incluindo Android e iPhone. Desligar dados móveis e desconectar a internet do roteador mantendo o Wi-Fi. Repetir com PWA instalada após W3. Registrar modelo, sistema, navegador, anfitrião, tipo de rede e resultado sem salvar segredos.
- Bloquear conexões fora da LAN. Testar redes diferentes com internet, VPN e troca de interface. Se faltar evidência de restrição local, paridade Android/iOS ou reconexão, não expor salas na versão pública. Sem servidor remoto de contingência.
- O orquestrador confirmou o domínio `galerows.com.br` ativo no Registro.br. DNS e configuração do Pages seguem sem alteração. Validar HTTPS e origem definitiva antes de distribuir. Instalações e armazenamento de uma origem provisória podem ficar separados da origem definitiva.
- Reversão de emergência. Suspender a oferta de salas em caso de falha de privacidade. Em caso de quebra da abertura, republicar versão estável com atualização do service worker e verificar em aparelho já instalado. Preservar os dados locais.

## W1 • Registro técnico de 19/12/2026

**Aprovada com ressalvas para abertura e navegação.** Base `a113415`, referência `3b35914`, Galerows 1.0.9, Node v24.15.0 e npm 11.12.1. Worktree e branch conferidos, limpos no início. Na revalidação W0, 11/11 testes selecionados e 26/26 de conteúdo no build Pages. O preview confirmou que até `#/jogar` abria a landing.

### Arquivos e decisões

- `src/main.tsx`, novo `src/app/Entry.tsx`, `src/app/appMode.ts`, `App.tsx` e `routes.tsx`. Entrada reativa a hash e histórico, módulos sob demanda, I18n antes da montagem e opção de recarregar em falha. HashRouter com base interna `/jogar` reaproveita as rotas. BrowserRouter preservado para Capacitor e previews explícitos de desenvolvimento. A captura de popstate evita que o roteador interprete âncoras da landing ao voltar.
- Em `src/features`, `landing/LandingPage.tsx` inclui Jogar agora, âncoras e FAQ. `hub/{GameCard,GameCoverflow,HubHeader,HubScreen}.tsx` e `settings/SettingsScreen.tsx` corrigem caminhos ou ofertas de LAN. `games/GameModeEntry.tsx`, `players/PlayersScreen.tsx` e `onboarding/GuideCards.tsx` ocultam opções de sala na web pública. `content/contentAdmin.ts` restringe administração. As rotas de sala continuam condicionadas ao Android e às flags.
- `adedonha/{AdedonhaSetupScreen,AdedonhaPlayScreen}.tsx` geram links sob a base correta. O leitor aceita código puro, URL anterior e URL com fragmento. `privacy/{PrivacyScreen.tsx,privacy.config.ts}` preservam a base e recarregam o catálogo após limpeza para descartar dados em memória. A limpeza destrutiva não foi executada.
- Testes em `src/main.test.tsx` (novo), `src/app/{appMode.test.ts,routes.test.tsx}` e nos testes de LandingPage e SettingsScreen. Inspecionados também registro de jogos, I18n, Preferences, setup nativo, plugins de ciclo de vida, splash, barras, háptica, política de anúncios, avaliação da loja e disponibilidade LAN. Anúncios continuam ocultos. Nenhuma mudança de dependência, binário, manifesto, cache ou publicação.

### Validação automatizada

Os três comandos do roteiro acima foram repetidos. Na W1 passaram 20/20 testes selecionados em três arquivos. A bateria complementar passou com 127/127 em 24 arquivos. A simulação Android de SettingsScreen inicialmente falhou na expectativa de Wi-Fi e passou após simular também a plataforma Capacitor. ESLint passou nos arquivos TypeScript e TSX da mudança. A suíte completa permanece em W7.

```sh
npm test -- src/app/routes.test.tsx src/app/useNativeAppSetup.test.tsx src/features/landing src/features/hub src/features/adedonha src/features/multiplayer/lan/lanPlatform.test.ts src/features/privacy src/features/settings src/features/games/GameModeEntry.test.tsx src/features/content/contentAdmin.test.ts src/main.test.tsx src/features/players
```

### Previews locais de produção

Builds concluídos com TypeScript e 26/26 testes de conteúdo por base. Cada build foi copiado e testado antes de gerar o seguinte. Os diretórios abaixo estão ignorados pelo Git. Para reproduzir, usar os comandos de build do roteiro na ordem indicada e copiar cada `dist` para uma pasta nova antes de compilar a outra base. Para servir os artefatos desta rodada em terminais separados, caso as portas estejam livres, usar

```sh
npm run preview -- --outDir w1.local/pages-final --base=/Galerows/ --host 127.0.0.1 --port 4187 --strictPort
npm run preview -- --outDir w1.local/root-final --base=/ --host 127.0.0.1 --port 4188 --strictPort
```

| Base | Chrome 159 headless no Mac | Safari 26.5 no Mac |
| --- | --- | --- |
| `/Galerows/` | 10 telas iniciais, 355 respostas monitoradas | 10 cartões, configuração de Cidade Dorme e folha de Adedonha |
| `/` | 10 telas iniciais, 353 respostas monitoradas | 10 cartões, configuração de Cidade Dorme e folha de Adedonha |

- Ambos nas duas bases abriram a landing sem os módulos App e I18n, seguiram Jogar agora, voltaram a `#jogos`, avançaram ao catálogo, recarregaram catálogo e jogo, abriram a configuração de Cidade Dorme, `#duvidas` e Minha Galera sem entrada LAN. Convite da Adedonha por URL com duas categorias e letra B sobreviveu ao reload e abriu a folha. Política local com HTTP 200.
- No Chrome, zero erros de console ou HTTP ≥ 400 no fluxo final. As tentativas de acessar diagnóstico, core, lobby, ajuda de multiplayer e administração voltaram ao catálogo. Em ensaio separado, bloquear o módulo App mostrou o aviso e Tentar novamente recuperou os dez cartões após o desbloqueio. No primeiro ensaio houve aviso de basename ao voltar e bloqueio de vibração em clique sintético sem ativação do usuário. A captura de popstate corrigiu o primeiro. Repetir com gesto de usuário reconhecido pelo Chrome eliminou o segundo. Safari sem imagens quebradas ou erros HTTP identificados via Resource Timing, sem captura integral do console.
- Evidências locais em `w1.local/evidence/`. Logs de build, testes, `{chrome,safari,failure,privacy}-{pages,root}-final.txt` e capturas `{galerows,root}-final-{landing,hub,game}.png` em viewport 390 × 844. Nas linhas de navegação, os campos são fragmento, título, cartões, selos LAN, imagens quebradas e recursos com erro ou fora da base.
- Pendências registradas antes da homologação W1. Android e iOS verificados por inspeção e testes com plataforma simulada, sem executar binários. Validar aparelhos reais, permissão de câmera, QR físico, toque, persistência e partidas completas dos dez jogos. Alguns textos originais dos jogos ainda citam conteúdo offline. Abertura a frio sem rede não foi implementada nem validada. Revisar esses textos antes de publicar. Sem push, deploy ou início de W2.

### Proposta W2 registrada em W1

Arquivos previstos originalmente em `experiments/qr-webrtc/` fora de `public`, sem rota, importação no app ou entrada no build de produção.

- `index.html` e `main.ts` para página de teste com HTTPS local confiável, permissão de câmera, escolha de papel, envio de mensagens de prova e reinício.
- `peer.ts` para RTCPeerConnection com `iceServers: []`, DataChannel e coleta ICE completa antes da troca. `qr.ts` para oferta e resposta por QR nos dois sentidos com qrcode e jsQR existentes, medindo tamanho, tempo e legibilidade. Se necessário, fragmentos numerados com validade, limite de tamanho e rejeição de partes inconsistentes. Sem STUN/TURN ou sinalização externa.
- `qr.test.ts` e `README.md` para limites, falhas, matriz física e registro sem SDP, IPs ou segredos. Inverter anfitrião em Chrome Android e Safari iPhone no Wi-Fi sem internet, testar troca, suspensão e reconexão. Repetir com redes distintas, VPN, isolamento de clientes e troca de interface. Examinar o par selecionado com getStats. Candidatos host e QR não provam LAN. Interromper se o caminho local não puder ser confirmado e manter salas ocultas se a restrição não for demonstrável. Não integrar RoomSessionProvider nesta prova.

## W2 • Prova isolada de 19/12/2026

**Transporte demonstrado em Chrome desktop. Restrição à LAN inconclusiva. Sem aprovação para lançamento ou integração.** Exceção autorizada pelo orquestrador sobre W1 `c86baab`. A prova ocorreu em paralelo à homologação de W1 pelo Executor A. Nenhuma alteração em código do aplicativo, artefatos congelados, previews W1, dependências, plataforma nativa, DNS ou confiança do sistema.

### Entrega e reprodução

[Instruções e matriz física](../experiments/qr-webrtc/README.md). Arquivos restritos a `experiments/qr-webrtc/` e este registro. A página `index.html` usa `style.css` e `main.ts`. `peer.ts` controla coleta ICE, verificação do par e mensagens. `qr.ts` valida e remonta oferta e resposta completas por QR ou entrada manual. `build.mjs`, `tsconfig.json`, `server.mjs` e `.gitignore` isolam o build, a distribuição local e o perfil de teste. `checks.mjs`, `smoke.mjs` e `audit.mjs` cobrem os testes e o isolamento.

Executado na pasta da experiência com Node 24.15.0 e npm 11.12.1, usando qrcode e jsQR já presentes.

```sh
../../node_modules/.bin/tsc -p .
../../node_modules/.bin/eslint *.ts *.mjs
node build.mjs
node --test --test-reporter=spec checks.mjs
node smoke.mjs
node audit.mjs
```

- TypeScript e ESLint passaram. Build independente em `site.local/`, 36 módulos transformados. Servidor estático local com GET 200 em loopback na porta 4292. Evidência local sem descrições nem dados de conexão em `experiments/qr-webrtc/evidence.local/run.txt`.
- 22/22 testes passaram. Incluem fragmentos fora de ordem e duplicados, corrupção, mistura, tamanho, expiração, papel e vínculo da resposta, SDP, mensagens, seleção do par, coleta completa e recusa de rotas pelo servidor.
- Chrome headless 159.0.8154.108 no mesmo Mac, duas páginas em perfil temporário. DataChannel real com `iceServers: []`, sem infraestrutura de sinalização, STUN/TURN externos ou banco. Teste manual automatizado e novo pareamento com papéis invertidos via QR real e câmera simulada. Em ambos, host/host UDP e pulsos confirmados nas duas direções.
- A primeira simulação de câmera não entregou os quadros ao leitor. Corrigido o gerador de vídeo de teste com redesenho periódico dos QR. Rodada final passou também com negativa simulada de câmera, entrada malformada, fechamento remoto, reinício e bloqueio por ausência simulada de estatísticas.
- Builds públicos em memória, sem gravar `dist`, inspecionados em `/Galerows/` e `/`. Cada um apresentou 455 módulos emitidos, zero módulos experimentais e zero marcadores da prova. Sem importação, rota ou arquivo experimental em `src/` ou `public/`.

| Rodada final | Oferta e resposta | Partes | Abertura observada nos dois lados | Ida e volta |
| --- | --- | --- | --- | --- |
| Campo manual automatizado | 716 e 714 bytes | 2 + 2 | 544–551 ms | 1–2 ms |
| QR com vídeo sintético | 716 e 713 bytes | 2 + 2 | 1171 ms | 1–2 ms |

Medições de uma execução local, sem valor preditivo para leitura por câmera física. A reconexão cria nova oferta. Não há retomada de partida. As sondas fixas podem atravessar uma rede roteada. A ausência de servidores ICE e os tipos de candidatos não garantem mesma LAN. Só o modo de teste existe, com bloqueio diante de par ausente, incompatível ou alterado. O estado LAN permanece inconclusivo mesmo com pulsos confirmados.

### Próxima decisão

O orquestrador aprovou a demonstração do transporte desktop. A restrição à LAN segue inconclusiva, sem integração com jogos. Nenhum Safari compartilhado ou aparelho físico utilizado pelo Executor B. Pendente infraestrutura HTTPS local já confiável nos aparelhos, sem instalar certificados nesta rodada. Inverter anfitrião entre Chrome Android e Safari iPhone, sem WAN e com dados móveis desligados. Medir câmera, legibilidade, suspensão e novo pareamento. Fazer controles negativos com redes distintas, VPN, isolamento de clientes e troca de interface. Sem evidência de restrição LAN, manter o multiplayer web desativado.

## W3 • Instalação pelo navegador e ressalvas W1 em 19–20/12/2026

**Entrega técnica local a partir de `da19b4c`. Aguardando QA independente e instalação física.** A aprovação de W1 comunicada pelo orquestrador cobre abertura e navegação. O Executor A registrou 40/40 aberturas, oito partidas de Adedonha e Quem Sou Eu em quatro combinações, persistência, dois viewports e salas ocultas. Foram 2.514 respostas no Chrome sem HTTP ≥ 400 ou erros de console. Os artefatos W1 permanecem congelados. A prova W2 continua isolada.

### O que mudou

- `public/site.webmanifest`, `vite.config.ts` e `index.html` definem identidade por base, escopo relativo, início em `./#/jogar`, modo standalone, metadados e os ícones existentes. O build emite o caminho da base como [id do manifesto](https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/Manifest/Reference/id), pois esse campo é resolvido a partir da origem. Um id literal `./` identificaria a raiz também no Pages.
- `src/main.tsx` e `src/app/webInstall.ts` capturam o evento antes da landing sob demanda. O pedido depende de um clique e cada evento só pode ser usado uma vez. Aceitar o pedido não comprova instalação. A oferta é ocultada com `appinstalled`, `display-mode: standalone` ou `navigator.standalone`. Abertura standalone sem fragmento entra no catálogo. Links profundos são preservados. Capacitor e prévias explícitas não iniciam o controlador.
- `LandingPage.tsx` e `landing.css` priorizam Jogar agora e Instalar no celular. Sem prompt ou em caso de erro, há instruções para Safari no iPhone, Chrome Android e computador. Recusar permite continuar no navegador. App Store e Google Play permanecem em breve sem links fictícios.
- Ressalvas tratadas nas nove telas iniciais que anunciavam uso offline, na escolha do modo local, no Guia e em Minha Galera. O aviso, a tela de privacidade e `public/privacy.html` esclarecem que salas LAN estão indisponíveis na web e preservam as informações das versões nativas. O botão QR do cabeçalho de Adedonha ganhou nome acessível. Textos localizados em português, inglês e espanhol. Nenhuma alteração em dependências, binários, experiência W2 ou fluxo de publicação.

### Validações

Node 24.15.0, npm 11.12.1. TypeScript e ESLint dos arquivos TS/TSX alterados passaram. A seleção abaixo passou com **195/195 testes em 38 arquivos**, incluindo evento antecipado, aceite, cancelamento, falha, ausência de API, appinstalled, standalone e nativo, manifesto sob as duas bases, textos dos jogos e botão QR. Os builds finais executaram **26/26 testes de conteúdo cada**. As repetições não são testes distintos.

```sh
npm run typecheck
npm test -- src/app src/main.test.tsx src/features/landing src/features/adedonha src/features/privacy src/features/settings src/features/onboarding src/features/hub src/features/games src/features/players src/features/multiplayer/lan/lanPlatform.test.ts src/features/multiplayer/threeGamesRoomIntegration.test.ts src/i18n
npm run build -- --base=/Galerows/ --outDir w3.local/pages-final
npm run build -- --base=/ --outDir w3.local/root-final
```

Os comandos de build registram a execução original. Para repetir, escolher novos diretórios vazios. Os dois diretórios finais foram protegidos contra escrita. Para servir as cópias existentes quando as portas estiverem livres, usar terminais separados.

```sh
npm run preview -- --outDir w3.local/pages-final --base=/Galerows/ --host 127.0.0.1 --port 4287 --strictPort
npm run preview -- --outDir w3.local/root-final --base=/ --host 127.0.0.1 --port 4288 --strictPort
```

| Artefato | Preview e início | SHA-256 agregado |
| --- | --- | --- |
| `w3.local/pages-final` | [Landing Pages](http://127.0.0.1:4287/Galerows/) · [Catálogo Pages](http://127.0.0.1:4287/Galerows/#/jogar) | `52e066cbe8d15a2f7fc8b8cbf835efa1a334939ec2e8ef0f87de884ac6df364c` |
| `w3.local/root-final` | [Landing raiz](http://127.0.0.1:4288/) · [Catálogo raiz](http://127.0.0.1:4288/#/jogar) | `d9885df48a753e488667f93fca833fb08c25f962af5e7e8d3eee8b251d4be874` |

Hashes recalculados após os testes, dentro de cada diretório.

```sh
find . -type f -print0 | LC_ALL=C sort -z | xargs -0 shasum -a 256 | shasum -a 256
```

### Evidência no Chrome e limites

- Chrome headless 159.0.8154.108 com perfil isolado por base. Em cada execução houve 310 respostas observadas, sem erros HTTP ou de console. Manifesto HTTP 200 com `application/manifest+json`, escopo, id e URL inicial confirmados pelo navegador. Ícones comuns 192 e 512, maskable 512 e Apple 180 retornaram 200 com `image/png` e dimensões decodificadas corretas. Política local HTTP 200.
- Nenhum erro de instalabilidade indicado pelo Chrome. Evento real `beforeinstallprompt` observado e interceptado nas duas bases. Para verificar as instruções, o teste suprimiu o prompt na carga seguinte e abriu o catálogo pelo diálogo. A URL inicial real do manifesto também abriu os dez cartões. Conferidos os dez jogos, modo local, privacidade e abertura do diálogo pelo botão QR. Larguras verificadas de 320 a 1366 pixels.
- O Chrome não aplicou a emulação de display-mode via protocolo. A verificação complementar no navegador usou `navigator.standalone` simulado, com abertura no catálogo e oferta oculta. Os resultados de aceitar e recusar foram simulados nos testes. Não houve instalação real nem uso do Safari compartilhado.
- Em cada base, o teste do grafo público excluiu módulos de `experiments/`. A inspeção dos 216 arquivos finais de cada artefato não encontrou marcadores de W2 ou registro de service worker. Zero registros de service worker nos perfis de teste.
- Logs e capturas locais em `w3.local/evidence/`, incluindo `tests.log`, `typecheck.log`, `lint.log`, `isolation.log`, `{pages,root}-build.log`, `{pages,root}-chrome.log`, arquivos `.sha256` e imagens de landing, instruções, catálogo, Mímica e privacidade. Resultados preliminares ficam em `w3.local/iterations/`.

**Próxima decisão** — homologação independente, depois validação física via HTTPS no Android e iPhone, incluindo recusa, instalação, abertura pelo ícone e persistência. Instalar não prepara os jogos para uso sem rede. O navegador pode não oferecer um prompt. A autorização posterior de W4 está registrada abaixo. Nenhum push, deploy ou mudança em DNS, Pages, certificados ou rede.

## W4 • Preparo offline web em 20/12/2026

Candidato técnico local sobre W3 `e0af247`, antecipado com autorização do orquestrador durante a homologação independente de W3 e W5 online. As compilações anteriores ficaram intocadas. W2 continua isolada, LAN inconclusiva e salas ocultas. Sem alterações nativas, novas dependências, backend, publicação ou mudança de infraestrutura.

### Como usar e o que é verificado

1. Abrir o catálogo com conexão e escolher **Preparar para jogar offline**. A landing inicial e a instalação do ícone não iniciam o preparo. Só a web de produção em contexto seguro pode registrar o worker. A confirmação vale para aquele navegador, origem e base. Conferir novamente ao abrir pelo ícone.
2. Aguardar **10 jogos prontos para jogar offline**. Em caso de espaço insuficiente, liberar espaço e repetir. Se a aba ainda não estiver controlada, fechar todas as abas do Galerows e reabrir. Voltar ao catálogo e à janela dispara nova conferência. Arquivos removidos exigem conexão para reparo. Sem o registro do worker e sem rede, o próprio navegador pode exibir sua página de falha.
3. **Verificar e atualizar** consulta a nova versão quando há rede. O navegador também pode procurar atualizações do worker já registrado. Após o aviso de atualização preparada, terminar as partidas e fechar todas as abas do Galerows. A próxima abertura usa a nova versão. Não há recarga automática.

O plugin em `vite.config.ts` e `scripts/offlineBuild.ts` combina os arquivos públicos com a saída efetiva do Vite, inclusive módulos sob demanda, conteúdo, idiomas, mídia e manifesto específico da base. Gera `offline-inventory.json` e incorpora a lista em `sw.js`. A versão inclui a base, o inventário com tamanhos e SHA-256 e o código do worker. O worker é gerenciado pelo navegador e o inventário é o marcador de conclusão. Ambos ficam fora da lista de 216 recursos para evitar autorreferência.

- `scripts/offline-worker.mjs` restringe o atendimento a GETs estáticos enumerados na mesma origem e ao documento de entrada exato. Mantém o hash no navegador, ignora queries, autorização e rotas externas ao pacote. Downloads de preparo omitem credenciais e referência, recusam redirecionamentos e têm limite de 20 s por arquivo. Verifica bytes, hashes e tipos essenciais, relê o cache e grava o marcador por último. Atende faixas de áudio. A navegação confere todo o pacote, com custo de leitura local. Ao faltar arquivo, tenta a rede sem incorporar respostas avulsas ao cache. Há página de recuperação 503 para navegação sem pacote completo nem rede.
- `src/app/offline.ts` e `src/features/hub/{OfflinePanel.tsx,HubScreen.tsx,hub.css}` tratam progresso, verificação, nova tentativa, quota e versão em espera. A sessão aguarda até 180 s por operação de instalação ou resposta. O texto em `LandingPage.tsx`, `public/privacy.html` e `common.json` e `hub.json` dos três idiomas distingue instalar e preparar.
- Sem `skipWaiting`. A adoção inicial depende de pedido explícito de uma aba sem controlador, módulo de entrada correspondente, cliente único no escopo e ausência de versão em espera. A nova versão prepara cache próprio. Só na ativação, após verificação, limpa versões antigas com prefixo reservado da mesma base. Não limpa preferências, partidas ou caches alheios. Uma atualização pode exigir espaço para dois pacotes.
- **Rollback previsto** em eventual publicação autorizada. Restaurar o conjunto íntegro conhecido da mesma base, com seus arquivos e worker compatível no mesmo URL. Manter os módulos anteriores disponíveis durante a transição. Conferir o pacote, concluir partidas e fechar as abas antes de reabrir. Não retirar apenas o script nem limpar dados do site. A reversão operacional ainda não foi ensaiada.

### Candidatos congelados e evidências locais

| Diretório e catálogo | Bytes dos 216 recursos | SHA-256 agregado do diretório |
| --- | ---: | --- |
| [w4.local/pages-final](http://127.0.0.1:4387/Galerows/#/jogar) | 11.164.792 | `3b2e15ac2b5012ccccc86ac08340a60f66a93c4692e28a9bf0c4926b5c85f820` |
| [w4.local/root-final](http://127.0.0.1:4388/#/jogar) | 11.164.612 | `50604369040fbf972aa06c170d8030c1bb59fe783a6e3a8a84bfcb681405a111` |

Diretórios sem permissão de escrita, ignorados pelo Git. Mesmos hashes antes e depois dos ensaios, calculados dentro de cada diretório com `find . -type f -print0 | LC_ALL=C sort -z | xargs -0 shasum -a 256 | shasum -a 256`. Previews limitados a loopback. Manifestos, inventários, hashes, capturas e logs em `w4.local/evidence/`. Builds alternativos em `w4.local/{pages,root}-update` com `--minify false`. Usar novos destinos para recompilar.

### Validação automatizada

Node 24.15.0 e npm 11.12.1. Comandos executados na pasta web.

```sh
npm test -- src/app src/main.test.tsx src/features/landing src/features/adedonha src/features/privacy src/features/settings src/features/onboarding src/features/hub src/features/games src/features/players src/features/multiplayer/lan/lanPlatform.test.ts src/features/multiplayer/threeGamesRoomIntegration.test.ts src/i18n scripts/offline-worker.test.mjs
npm run typecheck
node_modules/.bin/eslint vite.config.ts scripts/offlineBuild.ts scripts/offline-worker*.mjs src/app/{manifest.test,offline,offline.test}.ts src/features/hub/{HubScreen,OfflinePanel}.tsx src/features/landing/LandingPage.tsx
npm run build -- --base=/Galerows/ --outDir w4.local/pages-final
npm run build -- --base=/ --outDir w4.local/root-final
```

- 220/220 em 40 arquivos, incluindo a regressão W1/W3. Recorte de 27/27 em `scripts/offline-worker.test.mjs`, `src/app/offline.test.ts` e `src/app/manifest.test.ts`, já incluído nos 220. Cobertura de escopo, inventário real, integridade, versão, quota simulada, falhas, remoção, reparo, ativação, áudio, estados e bloqueio em nativo e desenvolvimento.
- TypeScript e ESLint passaram. Cada build passou 26/26 de conteúdo. O grafo não importou experimentos. Inspeção dos 218 arquivos por base sem marcadores de W2. GET 200 com MIME e bytes corretos para HTML, manifesto, inventário e worker nos previews. Ver `tests.log`, `unit.log`, `typecheck.log`, `lint.log`, `isolation.log` e `{pages,root}-build.log`.

### Chrome desktop real e falhas induzidas

Chrome headless 159.0.8154.108 com perfis isolados e cache HTTP desabilitado. Ensaios locais reproduzíveis com os auxiliares ignorados pelo Git.

```sh
node w4.local/smoke.mjs pages-final 4387
node w4.local/smoke.mjs root-final 4388
node w4.local/qa.mjs pages-final pages-update
node w4.local/qa.mjs root-final root-update
```

- Nos previews Vite, 23 respostas na landing, zero registro ou cache inicial. Primeiro preparo em 367 ms e 368 ms respectivamente na repetição local, sem extrapolar para rede móvel. Escopo e URL do worker confirmados. Após reinício offline, catálogo e Mímica com 75/75 respostas pelo worker por base. Ver `{pages,root}-preview-check.log`.
- Para injetar falhas, o ensaio completo serviu os mesmos arquivos em portas efêmeras de loopback. Forçou 404 no módulo de configuração da Mímica. O pacote parcial foi rejeitado, sem cache publicado. Nova tentativa em 461 ms e 758 ms, com 217 entradas incluindo o marcador. Na raiz houve um estado transitório de reabertura antes de o controlador ser confirmado.
- Fechou o processo, desligou o servidor de ensaio e reabriu cada perfil com rede bloqueada por CDP antes da navegação a frio. Sem visitas individuais online, abriu 10/10 jogos por base e concluiu Adedonha e Quem Sou Eu. Foram 120 respostas por base nesse fluxo, mais 216 leituras verificadas por SHA-256 e uma faixa MP3 de 100 bytes. Total de 337/337 pelo worker em cada base, sem HTTP ≥400 ou erro de console no caminho positivo. Há 17 MP3 no pacote. Query de teste não foi atendida offline.
- Exclusão de um módulo detectada, reparo sem rede rejeitado, resposta online e reparo confirmados. Exclusão integral do cache com registro preservado produziu a página 503 esperada e permitiu novo preparo online. Na atualização, uma versão incompleta preservou a antiga. A versão íntegra aguardou durante outra partida de Quem Sou Eu, concluída com o controlador original. Após reinício offline, 68/68 respostas pelo novo worker em cada base e apenas o novo cache do ensaio. Quatro registros sintéticos de jogadores, favoritos, ranking e idioma preservados. Ver `{pages,root}-chrome.log` e imagens `*-final-*.png`.

**Pendências** — QA independente, validação nativa física, Safari/iPhone e Chrome/Android via HTTPS, instalação, início frio pelo ícone em modo avião, espaço reduzido, remoção, múltiplas abas e atualização em aparelhos reais. A [política de armazenamento do WebKit](https://webkit.org/blog/14403/updates-to-storage-policy/) prevê limites e remoção de dados. A confirmação reflete o último teste do pacote e não garante retenção permanente. Não houve alteração de rede do Mac, teste físico ou liberação de lançamento.

## W5-01 • Impostor da Palavra em 20/12/2026

O Executor A concluiu oito fluxos online na raiz do candidato anterior, com sete aprovados e uma ressalva média. Em três rodadas com três pessoas, só duas receberam o papel. A condição já constava no [roadmap](../ROADMAP.md) e a divergência estava descrita na [arquitetura](multiplayer-architecture.md). A suíte anterior passava 31/31 no jogo e aceitava repetições. A correção segue a decisão de produto para o jogo local web. A homologação W5 pelo Executor A continua pendente.

### Regra, escopo e privacidade

- A configuração local aceita 3 a 12 participantes com identificadores distintos. A partida termina após uma rodada por pessoa. Não há campo de quantidade de rodadas. A web pública sorteia entre os participantes ainda elegíveis no início de cada rodada. Em uma partida nova completa, cada participante é impostor uma vez. O replay inicia outro ciclo e pode começar com quem terminou o anterior.
- Se futuramente houver R rodadas para N pessoas, a extensão proposta é executar a parte inteira de R/N ciclos independentes e sortear R mod N pessoas distintas no ciclo final. Ninguém se repete dentro do mesmo ciclo. Essa opção não existe nesta entrega.
- A store usa `isPublicWeb()` ao criar, reiniciar e retomar. O padrão do motor, o desenvolvimento e o nativo mantêm os sorteios independentes anteriores. Nenhum componente LAN ou arquivo nativo mudou. A divergência de regra no nativo exige decisão própria.
- A fila web contém só identificadores de rodadas já iniciadas. Não há papel futuro gravado ou mostrado. A sessão local ainda armazena o papel atual para retomada. O último participante pode ser deduzido pelos resultados anteriores. A tela volta com a informação escondida ao recarregar.
- Ao abrir um save W4 válido na web, preservam-se a rodada corrente, os papéis anteriores, a carta e os pontos. A fila futura antiga é descartada em memória e a mudança é salva na próxima transição. `cycleFromRound` identifica a primeira rodada coberta pela regra. Se já houve repetição, a correção não reescreve o passado nem acrescenta rodadas. As rodadas restantes priorizam exclusivamente pessoas ainda não sorteadas. O próximo jogo começa um ciclo completo.
- Arquivos em `src/features/impostor-da-palavra/` — `impostorDaPalavra.session.ts`, `impostorDaPalavra.store.ts`, `impostorDaPalavra.types.ts`, testes da sessão e da store e `ImpostorDaPalavraFlow.test.tsx`.

### Verificações e congelamento

Node 24.15.0 e npm 11.12.1. Os comandos de build abaixo registram a geração original. Para repetir, escolher destinos inéditos.

```sh
npm test -- src/features/impostor-da-palavra
npm test -- src/app src/main.test.tsx src/features/landing src/features/adedonha src/features/privacy src/features/settings src/features/onboarding src/features/hub src/features/games src/features/players src/features/multiplayer/lan/lanPlatform.test.ts src/features/multiplayer/threeGamesRoomIntegration.test.ts src/i18n scripts/offline-worker.test.mjs src/features/impostor-da-palavra src/features/ranking
npm run typecheck
node_modules/.bin/eslint src/features/impostor-da-palavra/{impostorDaPalavra.{session,session.test,store,store.test,types}.ts,ImpostorDaPalavraFlow.test.tsx}
npm run build -- --base=/Galerows/ --outDir w5.local/pages-final
npm run build -- --base=/ --outDir w5.local/root-final
```

- 48/48 focais em oito arquivos, incluídos nos 273/273 em 49 arquivos da regressão. Casos determinísticos de 3 a 12 pessoas, limites 2 e 13, validação de histórico, migração, retomada, replay, sigilo e fluxos completos web e nativo simulado. TypeScript e ESLint passaram. Cada build passou 26/26 de conteúdo.
- Nas duas bases, manifesto, id, escopo e início resolvidos localmente. GET 200 para a entrada, privacidade, manifesto, ícones, inventário e worker. Conferidos 216 hashes de recursos e 218 arquivos por candidato sem marcadores W2. O grafo de módulos não importa experimentos.

| Diretório congelado | Preview local | SHA-256 agregado |
| --- | --- | --- |
| `w5.local/pages-final` | [Landing](http://127.0.0.1:4487/Galerows/) · [Catálogo](http://127.0.0.1:4487/Galerows/#/jogar) | `b74e5c936e5b4ca13e7be3d984cfea10f98873955344805650086a77f9b7c6a4` |
| `w5.local/root-final` | [Landing](http://127.0.0.1:4488/) · [Catálogo](http://127.0.0.1:4488/#/jogar) | `d751300c3fd7dbf65f3569dd962dd4416620bc00fb87feb6a41e76f4d08e0d8d` |

Diretórios ignorados, sem permissão de escrita. Hashes iguais antes e depois dos ensaios, usando em cada diretório `find . -type f -print0 | LC_ALL=C sort -z | xargs -0 shasum -a 256 | shasum -a 256`. Nenhum candidato ou servidor W1–W4 foi modificado.

### Chrome desktop real

Chrome headless 159.0.8154.108, perfis isolados. Seis partidas completas nos previews, três por base. Cada uma terminou com três impostores distintos confirmados nos resumos e empate em 2/2/2 sob acusações incorretas deliberadas. Em cada partida, recarregar durante a revelação na segunda rodada preservou a sessão e ocultou a informação.

- Por base, online direto sem worker, 168 respostas. Online com preparo explícito, 168 respostas, 89 pelo worker. Replay após reinício do processo com o mesmo perfil e rede bloqueada via CDP, 155/155 respostas pelo worker. Zero HTTP ≥400 ou erros de console nos fluxos positivos. Nenhuma alteração de rede do computador.
- Evidências ignoradas em `w5.local/evidence/` — `baseline.log`, `focal2.log`, `regression.log`, `types.log`, `lint.log`, `isolation.log`, `{pages,root}-{build,chrome,direct,preview}.log`, inventários, manifestos, hashes e capturas dos placares. Auxiliares locais `qa.mjs`, `direct.mjs` e `preflight.mjs` em `w5.local/`.
- Pendente repetir com QA independente, instalação limpa em Safari/iPhone e Chrome/Android via HTTPS, início pelo ícone, modo avião físico, retomada e atualização em aparelhos reais. A validação do fluxo nativo foi automatizada, sem binários.

## W7 • Preflight local da rodada 5

Somente inspeção, resolução de URLs e ensaio local. Não houve alteração de workflow, credenciais, DNS, Pages, HTTPS público, CI remoto ou publicação.

| Aspecto | Pages de projeto | Domínio próprio na raiz |
| --- | --- | --- |
| Origem e base | `https://xavierrlx.github.io/Galerows/` | `https://galerows.com.br/` |
| Vite, id e escopo | `/Galerows/` | `/` |
| Abertura | `/Galerows/#/jogar` | `/#/jogar` |
| Worker e privacidade | `/Galerows/sw.js` e `/Galerows/privacy.html` | `/sw.js` e `/privacy.html` |

1. O [workflow atual](../.github/workflows/deploy-pages.yml) roda por push em main ou disparo manual. Usa Node 22, npm ci, build com `--base=/Galerows/`, upload de dist e deploy via Actions. Fixa `VITE_PRIVACY_POLICY_URL` em GitHub Pages. Para o domínio raiz, mudar a base e retirar a variável fixa para usar o caminho web relativo da aplicação, após autorização. Revalidar em Node 22 e testar os links internos de privacidade. O ambiente local foi Node 24.
2. Em uma mudança futura autorizada, [verificar a titularidade no GitHub](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/verifying-your-custom-domain-for-github-pages) via TXT, cadastrar o domínio em Pages antes de apontá-lo e conferir registros existentes. Seguir a [configuração oficial do domínio raiz](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site) para ALIAS, ANAME ou A, conforme o provedor. Evitar curingas. Definir o destino de www. Com publicação por Actions, o arquivo CNAME no artefato não configura o domínio. Aguardar certificado válido e [exigir HTTPS](https://docs.github.com/en/pages/getting-started-with-github-pages/securing-your-github-pages-site-with-https). Verificar redirecionamentos, conteúdo misto, MIME, instalação e escopo público.
3. O fragmento não chega ao servidor. As rotas de jogo dependem apenas do documento da base, sem reescrita geral. Não converter falhas de assets em HTML de sucesso. A navegação sem rede depende de preparo na própria origem. A troca de domínio separa o armazenamento, a instalação e os caches. Não presumir migração automática nem que o endereço padrão do Pages ficará disponível como alternativa independente após o redirecionamento.
4. Para reverter, preferir a última versão íntegra compatível com o formato da sessão na mesma origem e base. Manter os módulos antigos acessíveis durante a transição e restaurar o pacote inteiro, inclusive worker e inventário. Aguardar a conclusão das partidas e o fechamento de todas as abas. Conferir hashes, controlador, preferências, catálogo, privacidade e retomada offline. Nunca limpar os dados do site como procedimento de rollback. Uma reversão de domínio exigiria autorização e plano separado para Pages, DNS, certificado e a base correspondente.

### Ensaio de rollback na raiz

Cópias em `w5.local/rollback/`, servidor efêmero em loopback e perfis descartáveis. W4 recompilada a partir dos arquivos web de `git archive 6ef77fe`, sem consumir o candidato congelado. W5 copiada de `root-final`. Cada troca aguardou o novo worker em espera com o antigo ainda ativo. Fechou-se o Chrome e reabriu-se o perfil com servidor desligado e CDP offline. O cache anterior foi retirado após ativação e os quatro registros sintéticos de preferências, jogadores, favoritos e ranking foram preservados.

- **Partida ativa** — W4 → W5 preservou o papel corrente. Após salvar o histórico parcial, W5 → W4 ativou a versão anterior, mas o leitor antigo recusou a fila de tamanho menor que o grupo. Os dados permaneceram intactos. Restaurar W5 antes de iniciar outra partida recuperou a sessão. Não autorizar downgrade direto para W4 com partidas parciais. Se houver esse risco, usar uma versão de recuperação que mantenha o leitor W5.
- **Partida encerrada** — W5 → W4 abriu o mesmo placar final e preservou a sessão completa. A versão anterior reintroduz sorteios independentes nas partidas novas.
- Logs `rollback-chrome.log` e `rollback-direct.log`. Foi ensaiada a troca da distribuição e do worker na mesma origem local. A reversão pública do domínio, DNS e certificado não foi executada.
