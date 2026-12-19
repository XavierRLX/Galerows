# Galerows Web • 19 a 29 de dezembro de 2026

Meta de lançamento em 28/12, com 29/12 reservado para correções. Escopo técnico no [plano da PWA](planejamento-web-pwa.md). Os dez jogos locais são a prioridade. A meta adicional é liberar os três jogos em sala entre navegadores e PWAs, exclusivamente na rede local. A integração com os binários nativos fica para outro ciclo.

## Retomada no próximo chat

**Situação em 19/12/2026 — W0 concluída. Próxima etapa W1.** W1 a W9 são metas, sem execução automática. Ainda não há implementação da PWA, publicação web dos jogos ou validação física do multiplayer web.

Usar apenas a branch existente `feat/web-pwa-20261219` para todas as etapas. Não criar outra branch ou área de trabalho. Entrar diretamente na pasta abaixo, mesmo se o chat abrir na raiz original. Preservar as alterações locais da raiz e o trabalho iOS. A cópia de referência do plano fica nesta pasta web.

```sh
cd /Users/renanxavier/Documents/GitHub/galerows/.worktrees/web-pwa-20261219
git status --short --branch
git log -1 --oneline
```

### Primeiro trabalho de W1

1. Conferir [entrada](../src/main.tsx), [seleção de modo](../src/app/appMode.ts), [testes atuais](../src/app/appMode.test.ts), [landing](../src/features/landing/LandingPage.tsx), [aplicativo](../src/app/App.tsx) e [rotas](../src/app/routes.tsx). Hoje a produção web abre apenas a landing. A prévia de desenvolvimento usa `VITE_APP_PREVIEW=1 npm run dev`.
2. Manter a landing na raiz. Testar **Jogar agora** em produção, acesso direto a `#/jogar`, atualização, voltar, âncoras da landing e caminhos de imagens nas duas bases. A entrada atual escolhe o componente uma vez. Tratar também a mudança de fragmento com a página já aberta. Preservar a abertura nativa e manter diagnósticos fora da versão pública.
3. Repetir os comandos abaixo na pasta web. Conferir cada compilação com `npm run preview` antes de gerar a próxima. A compilação inclui 26 testes de conteúdo na base W0. Os três arquivos selecionados somam outros 11 testes. A suíte completa está prevista para W7.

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
