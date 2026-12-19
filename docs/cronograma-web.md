# Galerows Web • 19 a 29 de dezembro de 2026

Meta de lançamento em 28/12, com 29/12 reservado para correções. Escopo técnico no [plano da PWA](planejamento-web-pwa.md). Os dez jogos locais são a prioridade. A meta adicional é liberar os três jogos em sala entre navegadores e PWAs, exclusivamente na rede local. A integração com os binários nativos fica para outro ciclo.

## Retomada no próximo chat

**Situação em 19/12/2026 — W0 revalidada e W1 implementada localmente, em homologação.** O orquestrador autorizou antecipar somente a prova isolada W2 durante a homologação de W1 pelo Executor A. O aceite final de W1 continua pendente. Ainda não há implementação da PWA, publicação web dos jogos ou validação física do multiplayer web.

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
- Domínio sugerido pelo responsável galeros.com.br. Conferir também galerows.com.br pela grafia da marca antes da compra. Nenhuma disponibilidade presumida. Preferir uma única origem para site e jogo. Validar DNS, HTTPS, manifesto, escopo do cache, rotas, imagens e política de privacidade. Se o domínio atrasar, manter Pages para testes e avisar sobre nova instalação e dados separados se houver lançamento em endereço provisório.
- Reversão de emergência. Suspender a oferta de salas em caso de falha de privacidade. Em caso de quebra da abertura, republicar versão estável com atualização do service worker e verificar em aparelho já instalado. Preservar os dados locais.

## W1 • Registro técnico de 19/12/2026

**Escopo local em homologação.** Base `a113415`, referência `3b35914`, Galerows 1.0.9, Node v24.15.0 e npm 11.12.1. Worktree e branch conferidos, limpos no início. Na revalidação W0, 11/11 testes selecionados e 26/26 de conteúdo no build Pages. O preview confirmou que até `#/jogar` abria a landing.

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
- Pendências de homologação pelo Executor A e aceite do orquestrador. Android e iOS verificados por inspeção e testes com plataforma simulada, sem executar binários. Validar aparelhos reais, permissão de câmera, QR físico, toque, persistência e partidas completas dos dez jogos. Alguns textos originais dos jogos ainda citam conteúdo offline. Abertura a frio sem rede não foi implementada nem validada. Revisar esses textos antes de publicar. Sem push, deploy ou início de W2.

### Proposta W2 registrada em W1

Arquivos previstos originalmente em `experiments/qr-webrtc/` fora de `public`, sem rota, importação no app ou entrada no build de produção.

- `index.html` e `main.ts` para página de teste com HTTPS local confiável, permissão de câmera, escolha de papel, envio de mensagens de prova e reinício.
- `peer.ts` para RTCPeerConnection com `iceServers: []`, DataChannel e coleta ICE completa antes da troca. `qr.ts` para oferta e resposta por QR nos dois sentidos com qrcode e jsQR existentes, medindo tamanho, tempo e legibilidade. Se necessário, fragmentos numerados com validade, limite de tamanho e rejeição de partes inconsistentes. Sem STUN/TURN ou sinalização externa.
- `qr.test.ts` e `README.md` para limites, falhas, matriz física e registro sem SDP, IPs ou segredos. Inverter anfitrião em Chrome Android e Safari iPhone no Wi-Fi sem internet, testar troca, suspensão e reconexão. Repetir com redes distintas, VPN, isolamento de clientes e troca de interface. Examinar o par selecionado com getStats. Candidatos host e QR não provam LAN. Interromper se o caminho local não puder ser confirmado e manter salas ocultas se a restrição não for demonstrável. Não integrar RoomSessionProvider nesta prova.

## W2 • Prova isolada de 19/12/2026

**Transporte demonstrado em Chrome desktop. Restrição à LAN inconclusiva. Sem aprovação para lançamento ou integração.** Exceção autorizada pelo orquestrador sobre W1 `c86baab`. A homologação de W1 pelo Executor A segue independente. Nenhuma alteração em código do aplicativo, artefatos congelados, previews W1, dependências, plataforma nativa, DNS ou confiança do sistema.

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

Aguardar o orquestrador. Nenhum Safari compartilhado ou aparelho físico utilizado. Pendente infraestrutura HTTPS local já confiável nos aparelhos, sem instalar certificados nesta rodada. Inverter anfitrião entre Chrome Android e Safari iPhone, sem WAN e com dados móveis desligados. Medir câmera, legibilidade, suspensão e novo pareamento. Fazer controles negativos com redes distintas, VPN, isolamento de clientes e troca de interface. Sem evidência de restrição LAN, manter o multiplayer web desativado.
