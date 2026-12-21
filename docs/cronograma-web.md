# Galerows Web • 19 a 29 de dezembro de 2026

Meta de lançamento em 28/12, com 29/12 reservado para correções. Escopo técnico no [plano da PWA](planejamento-web-pwa.md). Os dez jogos locais são a prioridade. A meta adicional é liberar os três jogos em sala entre navegadores e PWAs, exclusivamente na rede local. A integração com os binários nativos fica para outro ciclo.

## Retomada no próximo chat

**Situação em 21/12/2026 — W5 e W7 desktop aprovadas por A. W8 inicial aprovada localmente. [RC3 em revisão](runbook-web-w8.md), merge e publicação suspensos. Correções de privacidade entre abas e abertura offline com query pendentes de QA independente.** O PO adiou os testes físicos, mantidos como risco residual com checklist posterior. W6 permanece bloqueada, salas web desativadas. Nenhuma integração, alteração de DNS, Pages ou publicação nesta rodada.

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
| 28/12 | W8 • Lançamento previsto | Publicar só após aprovação. Seguir o runbook W8, preservar a distribuição anterior e repetir o smoke no destino ativo. Testes em aparelhos adiados pelo PO |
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

## W7 • Candidato local da rodada 6 em 20/12/2026

**GO para QA independente. NO-GO para publicação.** O orquestrador comunicou o aceite W4 desktop pelo Executor A, com 44 fluxos offline, 40 aberturas e 4/4 atualizações. W5-01 ainda em homologação. Base técnica compatível para retorno a partir da W7 — W5 `4768ca01f2a73b61fa3077cc59969b25504edd6e`, sempre na mesma origem e base. Não usar W4 para recuperar partidas parciais.

### Mudanças locais e proteção da landing publicada

- O [workflow](../.github/workflows/deploy-pages.yml) anterior publicava automaticamente em push para main e fixava a política no endereço antigo. Na proposta local, push para main apenas valida a base de projeto. Em disparo manual, `target` admite `pages` (padrão conservador) ou `root`. Com `publish_url` vazio, só há validação. Upload e publicação exigem disparo manual em main e confirmação da URL completa exata correspondente. As permissões de escrita ficam restritas ao job de deploy. O seletor não altera o domínio em Pages. A versão remota do workflow não foi alterada.
- `vite.config.ts` gera canonical, Open Graph e política de privacidade conforme a base. `public/privacy.html` tem referência relativa no fonte. A política em `src/features/privacy/privacy.config.ts` usa a base em produção web, sem herdar a URL da loja. A configuração nativa continua aceitando a variável da loja e seu valor padrão. Testes em `src/app/manifest.test.ts` e `src/features/privacy/privacy.config.test.ts`.
- A landing permanece na entrada e o catálogo em `#/jogar`. O manifesto e o escopo mantêm a identidade W5 na mesma base. Os hashes dos arquivos JS e CSS distribuídos são iguais aos da W5. Entre os 216 recursos inventariados, mudaram apenas `index.html` nas duas bases e `privacy.html` na raiz. O inventário e o worker incorporam a nova versão. Sem mudança de jogo, protocolo, esquema de sessão ou código nativo.

### Artefatos W7 para o Executor A

| Destino | Candidato e preview de loopback | SHA-256 agregado |
| --- | --- | --- |
| `root` | `w7.local/root-final` · [Landing](http://127.0.0.1:4688/) · [Catálogo](http://127.0.0.1:4688/#/jogar) | `a7e7bbe956d371297300dfb9e45eb145e1cf3e22d4c2b792d761c68b92f23974` |
| `pages` | `w7.local/pages-final` · [Landing](http://127.0.0.1:4687/Galerows/) · [Catálogo](http://127.0.0.1:4687/Galerows/#/jogar) | `ad95992075ca5102c031070d136f33269badd0c7f24136f59ec4c817ee28d4a0` |

Os diretórios finais estão sem permissão de escrita e ignorados. Hashes conferidos antes e depois dos testes e reproduzidos por recompilação independente no mesmo worktree com `find . -type f -print0 | LC_ALL=C sort -z | xargs -0 shasum -a 256 | shasum -a 256` dentro de cada candidato. Não recompilar nos diretórios congelados.

### Evidência local

Node 22.24.0 oficial para macOS ARM64, SHA-256 conferido, npm 10.9.9. Executado `npm ci --prefer-offline` em cópia limpa das fontes web e testes, com 388 pacotes e lock de dependências instaladas idêntico ao do worktree. Nenhuma instalação global ou dependência nova. A cópia isolada sem os limites de varredura do checkout gerou 32.292 bytes extras de CSS no primeiro ensaio. Preservada em `w7.local/initial/` a distribuição preliminar. Os candidatos da tabela foram gerados no worktree com Node 22 e confirmados contra o CSS da W5. O ambiente Ubuntu do Actions e os serviços remotos não foram executados.

```sh
npm test -- --maxWorkers=4
npm run lint
npm run typecheck
npm run build -- --base=/ --outDir w7.local/root-final
npm run build -- --base=/Galerows/ --outDir w7.local/pages-final
ruby w7.local/workflow.rb
node w7.local/preflight.mjs
node w7.local/qa.mjs root-final 4688
node w7.local/qa.mjs pages-final 4687
node w7.local/qa.mjs rollback/w5-root
node w7.local/qa.mjs rollback/w5-pages
```

- 1.095/1.095 testes em 174 arquivos, seis testes focais de manifesto e privacidade incluídos. ESLint completo e TypeScript passaram. Builds com 26/26 testes de conteúdo cada. YAML lido localmente e 11/11 cenários do trecho shell do seletor aprovados em simulação, incluindo bloqueio por evento, branch e URL divergentes. Sem execução remota ou simulação de autorização do GitHub.
- Chrome desktop 159.0.8154.108 em perfis isolados, cache HTTP desativado. GET 200 e tipos corretos para entrada, ícones, privacidade, manifesto, inventário e worker. Links de privacidade da landing e configurações na base esperada. 216 hashes conferidos e 218 arquivos por base sem marcadores W2. Oito tentativas por base de rotas LAN, ajuda nativa, protótipo e experimento voltaram ao catálogo. Não há oferta de multiplayer web. Não se excluíram os módulos compartilhados necessários ao nativo.
- Nas duas bases, reinício com CDP offline, 10/10 jogos abertos e uma partida de Impostor concluída por base, com três papéis distintos, retomada na segunda rodada e placar 2/2/2. Foram 191/191 respostas pelo worker por base, sem erro de console ou HTTP ≥400. Nos ensaios preliminares a automação tentou interagir antes da tela pronta. O roteiro passou a aguardar o título e campo corretos antes de agir.
- Logs, inventários, capturas e hashes em `w7.local/evidence/`. Conferir `node.log`, `ci.log`, `dep-match.log`, `full.log`, `worktree-suite.log`, `focal.log`, `lint-full.log`, `types-final.log`, `workflow.log`, `isolation.log` e `{root,pages}-{build,preview,chrome,rollback}.log`. Roteiros e cópias de ensaio são locais e ignorados pelo Git.

### Rollback compatível ensaiado

Cópias isoladas dos artefatos reais em `w7.local/rollback/`, com conferência dos hashes W5 da tabela anterior. Por base, foi executado W5 → W7 → W5 com sessão parcial. A retomada preservou o objeto inteiro e continuou escondendo o papel após recarregar. A partida foi concluída e repetiu-se W5 → W7 → W5 com o resultado encerrado. O placar e o objeto salvo permaneceram idênticos.

As oito trocas conservaram o controlador antigo e dois caches enquanto a outra versão aguardava. Após fechar o processo, parar o servidor de ensaio e reabrir o perfil com bloqueio CDP, cada ativação conferiu controlador, escopo, versão do inventário, hash do HTML e cache único com 217 entradas. Jogadores, favoritos, ranking e idioma sintéticos foram preservados. Foi validada a versão instalada do Service Worker, sem instalar a PWA no sistema operacional. Não há necessidade demonstrada de outro leitor de recuperação. A W5 raiz volta temporariamente ao canonical antigo da política.

### Sequência operacional futura, ainda sem autorização

1. **Antes de qualquer ação pública**, obter homologação W5-01 e W7, identificar o proprietário e repositório corretos, preservar o artefato e a configuração da landing anterior, registrar a zona DNS existente, TTL, destinos e certificados. Garantir cópias recuperáveis da W5 e W7 de cada base fora da máquina de ensaio antes da mudança. Confirmar quem pode interromper a operação. Obter autorização explícita para cada escopo externo, incluindo integração, CI, publicação, Pages e DNS.
2. **Preparar e validar sem troca de tráfego.** Depois da autorização de integração, conferir que main contém o workflow protegido e o commit aprovado. Rodar a validação remota com a URL de publicação vazia e conferir a base selecionada. Confrontar o SHA-256 agregado impresso pelo build Linux com o do candidato homologado e revalidar diferenças antes do deploy. A escolha do destino não troca a origem do usuário nem migra instalação, preferências ou caches. Não misturar as duas bases.
3. **Comprovar titularidade.** Após autorização de DNS, usar o [desafio TXT do GitHub](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/verifying-your-custom-domain-for-github-pages), com nome e valor gerados para o proprietário real. Confirmar a verificação e manter o TXT. Não inventar o valor nem expor credenciais. Não substituir registros de e-mail ou outros serviços.
4. **Planejar a janela.** Manter a landing atual servindo até a troca autorizada. Se houver origem anterior, reduzir o TTL com antecedência de pelo menos o TTL vigente e conservar a origem durante a propagação. Validar previamente a raiz em HTTPS controlado quando disponível. Em um único site Pages, o domínio personalizado pode redirecionar o endereço padrão antes de DNS e TLS estarem prontos. Para continuidade estrita, manter uma origem independente para a landing até o novo destino passar no smoke. Sem essa alternativa, obter aceite da janela ou adiar. Não prometer indisponibilidade zero.
5. **Vincular e publicar.** Confirmar a fonte Actions e cadastrar `galerows.com.br` nas configurações Pages antes de apontar o DNS. No corte coordenado, selecionar `root` com confirmação `https://galerows.com.br/` somente quando autorizado. Conferir o artefato raiz, sem subpasta Galerows. O destino `pages` usa `https://xavierrlx.github.io/Galerows/` apenas em modo de projeto. Um arquivo CNAME no artefato não configura o domínio no fluxo Actions.
6. **Apontar o domínio.** Valores documentados pelo [GitHub Pages](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site) consultados nesta rodada. Reconfirmá-los antes da execução. Para o ápice `@`, usar os quatro A `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`. Se ativar IPv6, adicionar os quatro AAAA `2606:50c0:8000::153`, `2606:50c0:8001::153`, `2606:50c0:8002::153`, `2606:50c0:8003::153`. Se www for aprovado e o proprietário confirmado como xavierrlx, usar CNAME `www` para `xavierrlx.github.io.` sem caminho. Evitar curingas e registros conflitantes. Verificar servidores autoritativos e resolvedores independentes.
7. **HTTPS e smoke.** Aguardar certificado válido para todos os nomes escolhidos e [ativar Enforce HTTPS](https://docs.github.com/en/pages/getting-started-with-github-pages/securing-your-github-pages-site-with-https). A opção pode levar até 24 horas. Conferir redirecionamentos sem loop, TLS, ausência de conteúdo misto, landing, canonical, privacidade, catálogo, dez jogos, hashes, tipos, SW e atualização. Fragmentos não exigem reescrita no servidor. Não mascarar 404 de módulos com HTML. Não anunciar o endereço antes da aprovação.
8. **Aparelhos e monitoramento.** Validar instalação limpa pelo Chrome Android e Safari iPhone, abertura pelo ícone, preparo, modo avião, retorno a frio, partida parcial, fechamento de abas, atualização e ranking. Conferir novamente após um TTL e em 24 e 48 horas. Monitorar DNS, certificado, HTTP, console, erros de instalação e de integridade e relatos de perda de sessão, sem coletar dados de jogo. W6 fica bloqueada.
9. **Falha na primeira publicação.** Se o build falhar antes da troca, manter a publicação anterior. Se só a landing anterior tiver sido servida, restaurar o artefato e a configuração anteriores na base correspondente. Se clientes já receberam a PWA, restaurar o conjunto íntegro W5 da mesma origem e base usando um procedimento autorizado que preserve o workflow protegido. Não reaplicar o workflow automático do commit W5. Não retirar apenas o worker, apagar dados ou forçar reload durante jogo. Confirmar ativação após fechamento das abas e testar retomada. Se o defeito for DNS ou TLS, preservar a origem anterior e restaurar coordenadamente a configuração e os registros anteriores, evitando apontamentos órfãos. Uma simples troca de HTML não resolve caches instalados. Não garantir recuperação de dados já removidos pelo navegador.

## W8 • Preparação automatizada local em 20/12/2026

O orquestrador comunicou o aceite W5 desktop por A, incluindo a solução W5-01, com 74 fluxos e 80 aberturas. O PO adiou a homologação em telefones. Essa decisão permite avançar com a validação automatizada sem declarar instalação ou modo avião físicos. Naquele momento a W7 ainda estava em QA por A. A versão analisada é `03f0372`, sem novo build. O [runbook W8](runbook-web-w8.md) registra condições de corte, autorizações, domínio, comandos de validação, monitoramento, rollback compatível e checklist físico posterior. A decisão atual prevalece sobre o calendário físico das etapas anteriores.

- `scripts/smoke-web.mjs` verifica a distribuição por GET com SHA-256 aprovado. `scripts/smoke-browser.mjs` usa um perfil temporário exclusivo do Chrome. `node --test scripts/smoke-web.check.mjs` passou 16/16 casos locais de sucesso e falha, incluindo rejeição de redirecionamento incorreto, 404, corrupção de mesmo tamanho, MIME incorreto e identidade divergente. Sessões de teste sem contas ou dados reais.
- Nos previews W7 em 4687 e 4688, 218 arquivos conferidos por base, 13 caminhos restritos por base retornaram ao catálogo, 91 respostas online e 116 pelo worker após reinício offline por base. Zero falhas HTTP ou de console. Vinte aberturas dos dez jogos em dois perfis. Hashes agregados W7 iguais aos registrados na rodada 6 antes e depois da leitura. O teste local não comprova DNS, HTTPS ou redirecionamentos públicos.
- Em consulta somente leitura, main remota e local em `3b35914`, sete commits até W7. Workflow remoto ainda com publicação automática. Landing antiga em Pages respondeu 200. API pública de Pages retornou 404, sem acesso administrativo confirmado. Resolvedor local sem A ou AAAA para o domínio raiz. Evidências ignoradas em `w8.local/evidence/` — `git.log`, `dns.log`, `pages.log`, `fixtures.log`, `lint.log`, `{root,pages}-smoke.log` e `*-{before,after}.sha256`.
- **NO-GO público.** Aguardar homologação de A, autorização explícita e verificação dos controles externos. Nenhum push, merge, CI remoto, mudança de infraestrutura ou publicação. O endereço de projeto continua servindo a landing anterior.

## W8 • RC2 em 21/12/2026

A aprovou W7 (122/122, 40/40 offline, 16/16 rollback) e W8 inicial (16/16 fixtures, 2/2 smokes, 436 arquivos, 20 aberturas offline, 3/3 negativos). O PO adiou os testes físicos. O [PR #3](https://github.com/XavierRLX/Galerows/pull/3) recebeu a guarda de SHA-256 em `167af58`. Após a revisão, **merge e publicação suspensos**. A RC2 requer novo parecer independente de A, tratamento do bloqueio de privacidade e GO explícito.

| Base | Diretório congelado | Preview | SHA-256 |
| --- | --- | --- | --- |
| Raiz | `w8.local/rc2/root-final` | [4788](http://127.0.0.1:4788/) | `5ca1d91a585dc0879f451fe0500557d96d88ca190c4c37ca09e4c4dfdf135c19` |
| Projeto | `w8.local/rc2/pages-final` | [4787](http://127.0.0.1:4787/Galerows/) | `f4c2aeab6751cea3c7b667c5b85f90d74562a15a0a768d357e8dfdccca08bf2e` |

Evidências locais em `w8.local/rc2/evidence/`. Node 22.24.0, npm 10.9.9, Chrome 159 em perfis isolados.

- `worker-red.log` registrou duas falhas de mensagens descartadas antes da correção. O worker reconhece apenas janelas na entrada exata da base ou em index.html, ignorando query e fragmento só na identificação do documento. Requisições com query continuam fora do cache. Em `*-query.log`, entrada por `?utm_source=share`, clique no CTA, preparo, remoção simulada da política no cache, detecção, reparo e reabertura offline pela entrada limpa funcionaram nas duas bases. Não há garantia de navegar diretamente offline para URL com query.
- `rollback-red.log` registrou quatro falhas ao restaurar apenas o produto W5 (dois testes de manifesto e dois de privacidade). Com o conjunto de testes correspondente da W5, `rollback-green.log` registrou 1.091/1.091. A primeira cópia isolada incluiu classes extras de CSS na varredura de dependências. A repetição sem o link de dependências local e com regras de exclusão explícitas reproduziu os dois hashes W5 (`recheck-*.sha256`). Preservar o workflow W8 conforme o runbook.
- `npm test -- --maxWorkers=4` passou 1.097/1.097 em 174 arquivos. `npm run typecheck`, `npm run lint` e `node --test scripts/pages-guard.check.mjs scripts/smoke-web.check.mjs` passaram (14 guardas e 16 fixtures). Builds com `npm run build -- --base=/ --outDir w8.local/rc2/root-final` e equivalente para `/Galerows/` em `pages-final`, 26/26 testes de conteúdo por base. Não executar sobre os candidatos existentes.
- `*-smoke.log` e `isolation.log` confirmaram 218 arquivos por base, 13 rotas restritas por base, dez jogos a frio por base, 91 respostas online e 116 offline por base sem erro. Nenhum marcador W2. CDP rejeita operações pendentes na desconexão e limpa o perfil no teste de saída antecipada. O ensaio local não comprova instalação física, DNS, HTTPS ou CI remota.
- `*-rollback.log` registrou W5 → W7 → RC2 → W7 → RC2 → W5 em cada base, com partida parcial e encerrada, dez transições por base. Controlador antigo durante a partida, dois caches enquanto aguarda, um cache após reabertura sem servidor e com rede bloqueada por CDP. Sessões, placares e quatro preferências preservados. W7 original permanece congelada.
- Idioma da landing restaurado ao sair do catálogo. Descrição de armazenamento da Minha Galera usa a tradução existente. Teste de navegação cobre inglês, espanhol e português. Runbook atualizado com caminhos portáveis, previews e recuperação.

### Pendências da revisão

- **Bloqueio de privacidade** reproduzido em `privacy-probe.log` na raiz. Em um perfil descartável, abrir Impostor, iniciar partida com três nomes fictícios e apagar dados dos jogos pela tela de privacidade em outra aba. A sessão some do armazenamento e reaparece ao revelar e passar na primeira aba. A correção exige invalidar gravações obsoletas, inclusive durante concorrência e retomada, com regressão dos dez jogos e preservação nativa. Fora dos ajustes adicionais de baixo risco desta rodada. Não liberar antes de resolver e homologar.
- Continuidade de módulos antigos para abas sem pacote preparado permanece sem comprovação em Pages. O teste de atualização cobre clientes preparados. Antes do corte, validar uma estratégia para clientes online antigos. Não copiar scripts da produção para dentro do pacote homologado nem modificar seu hash durante o deploy.
- W2 continua isolada. Serializar o primeiro pulso com a verificação de abertura e revisar o encerramento do CDP experimental em rodada própria antes de qualquer retomada. Sem integração LAN.

## W8 • RC3 em 21/12/2026

**GO para homologação independente por A. NO-GO para merge e publicação.** A revisão incremental do CodeRabbit sobre `2e4d836` não acrescentou comentários acionáveis. O resumo manteve o risco de regravação entre abas e a ressalva sobre continuidade de clientes antigos. O orquestrador informou TXT propagado e titularidade verificada no GitHub. A configuração final do domínio permanece com o orquestrador.

| Base | Diretório congelado | Preview | SHA-256 |
| --- | --- | --- | --- |
| Raiz | `w8.local/rc3/root-final` | [4888](http://127.0.0.1:4888/) | `b3ee62d0a45b995e4e7a2182b32184b2f9e57367308ce32c73abe2dfe474909d` |
| Projeto | `w8.local/rc3/pages-final` | [4887](http://127.0.0.1:4887/Galerows/) | `f1057ca8aac913845cce13971643e582f859f79a2169dac64c71b6da1aa27ec6` |

### Correções e limites

- Na web de produção, os dez jogos passam pela mesma camada de preferências. A limpeza gira um identificador local aleatório sem dados de jogador, fora do grupo de preferências. Cada documento mantém a geração em que iniciou o acesso. A operação verifica a geração dentro da seção exclusiva, inclusive para remoção e nova limpeza. Uma aba antiga volta ao catálogo. Eventos de armazenamento, visibilidade, foco e retorno de página antecipam a invalidação. Perder o evento não permite gravar.
- A exclusão e os acessos usam Web Locks ou uma transação exclusiva de IndexedDB sem dados de partida quando Web Locks está ausente. O formato de armazenamento web do Capacitor permanece igual. A coordenação acompanha o armazenamento compartilhado na origem. O worker e o cache continuam limitados à própria base. Não apagar caches nem dados de outros aplicativos. Se o marcador não puder ser salvo, a limpeza falha antes da remoção e a tela oferece nova tentativa. O nativo continua usando o plugin.
- Somente navegação GET sem Authorization para a base exata ou index.html pode usar o documento canônico com query. O callback de fetch não grava URLs recebidas. Assets, política, API, caminhos alheios e buscas programáticas com query continuam excluídos.
- RC2, W7 e W5 continuam imutáveis. Uma aba que execute código anterior à RC3 não tem essa proteção. O ensaio de rollback abaixo comprova compatibilidade de dados entre sessões encerradas para troca de versão. Não autoriza downgrade público. Permanecem pendentes QA independente, decisão de corte, validações remotas e testes físicos adiados pelo PO.

### Evidências locais

Node 22.24.0, npm 10.9.9 e Chrome 159 em perfis exclusivos. Logs em `w8.local/rc3/evidence/`.

- `red.log` confirmou 14 falhas antes da correção (dez chaves de sessão ou progresso, duas corridas de exclusão e duas bases de navegação). `rc2-*-red.log` registrou timeout de navegação a frio na RC2. `focal2.log` passou 57/57. `npm test -- --maxWorkers=4` passou 1.116/1.116 em 175 arquivos. TypeScript, ESLint, 14 guardas de publicação e 16 fixtures do smoke passaram. Dois builds com 26/26 testes de conteúdo por base e reprodução byte a byte por nova compilação.
- `privacy-*.log` e `race-*.log` registram seis ensaios de duas abas com Impostor, usando contas inexistentes e nomes fictícios. Limpeza parcial e total, online e offline, incluindo execução sem Web Locks. Duas corridas com servidor desligado, CDP offline e notificações suprimidas enfileiraram a exclusão e o avanço antigo sob o mesmo bloqueio. A partida nova sobreviveu à recarga e à retomada. O restante do catálogo teve cobertura de persistência automatizada e abertura em navegador.
- `*-smoke-final.log` e `*-query.log` confirmaram 436 arquivos, 20 aberturas offline, quatro entradas a frio com query, 14 controles negativos e nenhuma chave de cache com query. Sem erro HTTP ou de console nos fluxos positivos. `isolation.log` confirmou ausência de marcadores W2 e manutenção da identidade e escopo.
- `*-rollback.log` registrou W5 → W7 → RC2 → RC3 → RC2 → RC3 → W5 em duas bases com partida parcial e terminada, 24 transições. Preferências, placar, sessão, espera do worker e ativação offline conferidos. `digests.log` confirmou em shell local os hashes RC3, rejeição dos hashes RC2 e ausência de sinal para upload em validação. Backups verificados em `archives.log`. Nenhum deploy ou disparo manual.
