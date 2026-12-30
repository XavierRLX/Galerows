# Kit da Galera V1

Implementação de 30/12/2026 na branch `feat/kit-da-galera-v1`, criada a partir de `main` em `ec1b32b`. Galerows 1.0.9, Android 1.0.9 (14), projeto iOS 1.0. A especificação original está em [v1.md](v1.md). Sem publicação ou alteração de versão.

## Como abrir

No hub, toque na maleta verde à direita de Minha Galera. A rota interna é `/kit`. A web pública usa `/#/jogar/kit` e o Capacitor usa BrowserRouter. O preview local de produção é servido na porta 4173. O pacote offline deve ser preparado com conexão em uma origem segura, como localhost no próprio computador ou HTTPS. HTTP no IP da rede permite testar a interface, mas não habilita o service worker no celular.

Para reproduzir a partida, importe sete jogadores em Times, divida em dois grupos, volte e inicie 60 segundos em Tempo. Em Placar, digite os dois times e marque um ponto. Volte ao Tempo e depois a Times para conferir a retomada. A transferência automática entre ferramentas continua fora da V1.

## Arquitetura

- `src/features/hub/HubHeader.tsx`, `hub.css` e `src/features/game-tools/KitIcon.tsx` implementam a entrada e a ilustração SVG. O cartão de participantes mantém sua seta. O painel offline continua independente.
- `src/app/routes.tsx` carrega `GameTools.tsx` sob demanda dentro do AppShell. A grade registra os nove componentes lazy. Há retorno por histórico, Escape e evento nativo `galerows:back`, foco no atalho de origem e saída explícita em entrada direta. Tela cheia é um modo de interface expandida com histórico próprio, sem exigir Fullscreen API. Confirmações usam o diálogo do sistema.
- `Ui.tsx`, `Entries.tsx` e `kit.css` contêm campos, controles, históricos e importação. A importação lê uma cópia do grupo e mantém IDs locais para homônimos. As traduções de `src/i18n/locales/{pt-BR,en-US,es-419}/kit.json` entram ao carregar o Kit. Apenas o nome acessível do atalho foi adicionado ao namespace do hub.
- `store.ts` cria uma store Zustand por ferramenta. A leitura é feita uma vez antes da interação. A atualização em memória é síncrona e as gravações são serializadas. O documento é `{ version: 1, data }`. Os esquemas validam o formato na leitura. Falha de leitura, conteúdo inválido ou falta de espaço exibem aviso e deixam a sessão disponível em memória. Um documento inválido pode ser substituído pela próxima edição. Não há backup remoto.
- Zod 4.4.3, já presente indiretamente no lockfile de desenvolvimento, passou a dependência direta para validação em execução. Sem bibliotecas novas para desenho, áudio ou sensores.
- `STORAGE_KEYS.toolPrefix` em `src/lib/storage/storage.keys.ts` usa `galerows.tools.<rota>` via LocalPreferences. A Lousa usa o banco IndexedDB `galerows.tools.board`, store `drawing`, com controle de geração contra gravação antiga após limpeza. `boardDb.ts` integra a limpeza global em `src/features/privacy/privacy.service.ts`. Cada ferramenta permite apagar seus dados separadamente. Reiniciar ciclos ou partidas não equivale à exclusão de todos os dados.
- Não há transmissão de participantes, respostas ou desenhos. Notas ocultas saem do DOM e da leitura assistiva. O ID revelado vive apenas no componente. O conteúdo permanece local e não é criptografado. Outra pessoa com acesso ao aparelho pode revelá-lo.
- `scripts/offlineBuild.ts` já inventaria os módulos, CSS e arquivos públicos. O fluxo de `src/app/offline.ts` e `scripts/offline-worker.mjs` foi mantido. Sons são sintetizados localmente com Web Audio. O aplicativo nativo usa o dist empacotado pelo Capacitor.

## Ferramentas e contratos para o design

Todos os módulos abaixo ficam em `src/features/game-tools/`. A camada visual deve consumir o resultado já escolhido. Eventos de animação nunca devem sortear, somar pontos ou gravar uma segunda entrada.

| Ferramenta | Arquivos e comportamento |
| --- | --- |
| Dados | `Dice.tsx`, `rules.ts`. D4, D6, D8, D10, D12, D20 e D100. De 1 a 100 dados iguais. Renderizar `{ faces, values, total }` do lançamento mais recente. Últimos 50 lançamentos. Toque e sensor passam pelo mesmo bloqueio. Sensor opcional por sessão com intervalo de silêncio de 850 ms. |
| Roleta | `Wheel.tsx`, `participants.ts`. Lista manual, em lote ou importada, nomes, cores, duplicatas sinalizadas, biblioteca, exclusão por ciclo e últimos 50 resultados. `spin` guarda ID, cópia dos itens elegíveis, índice e vencedor. Ponteiro às 12h, setores horários iguais. `angle(i,n)` retorna 1440 − (i + 0,5) × 360 / n graus. A exclusão afeta apenas o próximo giro. A última opção é identificada sem sorteio adicional. |
| Times | `Teams.tsx`, `participants.ts`. Fisher-Yates seguido de distribuição circular. O limite calcula o teto da divisão. Nomes, cores, capitães e movimentação por ID. Não permite esvaziar uma equipe. Reatribui a capitania se o capitão sair. Alterar a lista de entrada desfaz a formação anterior. |
| Lousa | `Board.tsx`, `board.model.ts`. Pointer Events com captura, coordenadas de 1000 × 1200, pincel, borracha, espessura, desfazer/refazer, limpeza confirmada e PNG sem controles. Acima de 160 traços ou 75 mil pontos, consolida traços antigos em ImageData e mantém até 80 traços recentes editáveis nessa compactação. A tela preserva a proporção do desenho. Link alternativo para abrir o PNG. |
| Notas | `Notes.tsx`. Texto livre ou lista com marcações e jogador opcional. Revelar uma nota oculta as demais. Troca de tela, perda de foco, pagehide, visibilidade e ciclo nativo protegem a exibição. Exclusão confirmada. |
| Placar | `Score.tsx`, `score.model.ts`. Por participante ou equipe. Marcações com ID, rodada e valor assinado. `standing` deriva classificação e líderes. Meta opcional, empate, encerramento manual, desfazer e nova partida. |
| Tempo | `Time.tsx`, `time.model.ts`, `timerStore.ts`. Cronômetro e regressivo com atalhos e 1 a 999999 segundos. `reading` usa início absoluto e tempo acumulado. `useDeadline` verifica o prazo dentro do Kit e consome a notificação uma vez. O visor não anuncia cada segundo. Se o sistema suspender o app, o aviso pode ocorrer só no retorno. Ajustes manuais no relógio do dispositivo podem alterar o cálculo. |
| Moeda | `Coin.tsx`, `rules.ts`. `flip` devolve heads ou tails, com texto traduzido e um resultado por lançamento. |
| Letras e números | `Letters.tsx`, `rules.ts`. A–Z ou inteiros inclusivos de −999999 a 999999. Sorteio por posição entre os itens restantes, sem materializar todo o intervalo. Alterar modo, limites ou repetição inicia outro conjunto. Histórico de 100 entradas. |

`rules.ts` usa getRandomValues com rejeição de valores excedentes e aceita uma fonte controlada nas regras de sorteio. Em `feedback.ts`, `useDraw` bloqueia a interação antes de executar a ação. A apresentação consome `busy` e o resultado persistido. A janela é de 650 ms para Dados e Moeda e 1600 ms para Roleta. Ao mudar as animações, manter os tempos de CSS e de bloqueio compatíveis. Movimento reduzido suprime a animação e mantém 120 ms de proteção. Som e vibração são opcionais e dependem de suporte e permissão.

## Evidências de validação

- Base antes da implementação, 180 arquivos e 1159 testes aprovados. Após a implementação, 183 arquivos e 1180 testes aprovados. Durante builds nativos simultâneos, uma execução excedeu 5 segundos em MimicaFlow. A repetição passou sem alterar Mímica ou seus limites de tempo.
- `rules.test.ts`, `Kit.test.tsx`, `store.test.ts` cobrem cálculos, interações das nove telas, falhas e recuperação, privacidade, limpeza, foco e retorno. O teste de HubHeader verifica os dois atalhos.
- `npm run typecheck`, `npm run lint`, `npm run test:content` (30 testes), `npm run test` e `npm run build` executados. Build com Vite e Node 24.15.0. JS gzip de index passou de 63,23 para 63,28 kB, App de 20,04 para 20,15 kB e i18n de 57,85 para 57,90 kB. O módulo GameTools separado mede 5,98 kB gzip, sem contar dependências e telas sob demanda.
- Chrome 159 em perfil isolado, produção em localhost. Preparação com rede, fechamento, reabertura sem rede e primeiro acesso às nove telas. `scripts/smoke-browser.mjs` também valida os dez jogos existentes e URLs com query. Foi necessário atualizar a verificação de Última Pista para o botão Puxar caso e a proteção do mediador da base atual. Nenhum código de jogo foi alterado.
- Cenário de sete participantes, distribuição, contagem de 60 segundos, ponto no Placar e retorno após 20 segundos mostrou 00:00:40. Após recarga offline, foram conferidos times, placar, tempo, nota oculta e lousa. Testados desenho, desfazer, refazer e acionamento de exportação PNG.
- Verificação de largura e controles no Chrome em 320 × 568, 360 × 800, 390 × 844 e 800 × 360, com fonte raiz de 16 e 24 px nos três idiomas. Capturas verificadas no hub e nas ferramentas. Movimento reduzido testado em navegador. Com permissão de movimento negada e áudio indisponível simulados, Rolar funcionou. A exclusão por ferramenta persistiu após recarregar e Voltar em uma entrada direta abriu a grade.
- Capacitor sincronizado em cópia temporária. Gradle assembleDebug e Xcode para simulador iOS 26.5 compilaram. O simulador de iPhone 16 abriu o hub e mostrou a maleta. No emulador Android 13, WebView 101, foram testados o APK em modo avião, abertura das nove telas, lançamento de dado e retorno físico emulado. A inspeção revelou incompatibilidade de dvh no WebView antigo. A correção usa vh por padrão e dvh apenas com suporte.
- Servidor Vite preview da própria worktree, porta 4173. A página, o módulo GameTools, o service worker e o inventário offline foram comparados byte a byte com o dist local. Inventário 87cedb2dd4dd0fc5e40a7da84e022edfe1348e5223aa97b5a75335f535133ceb.

## Validações pendentes em aparelhos reais

Repetir a partida no Android e no iPhone, incluindo PWA instalada e reinício em modo avião. Conferir descoberta da maleta com usuários, leitor de tela, teclado, caneta, rotação, permissão de movimento, áudio e vibração após bloqueio e exportação no Safari e nas WebViews. A abertura das nove ferramentas no iOS físico ou simulado ainda precisa de validação integral. Nenhuma garantia de alerta com aplicativo encerrado. Arte avançada e sincronização entre ferramentas ficam fora desta versão.
