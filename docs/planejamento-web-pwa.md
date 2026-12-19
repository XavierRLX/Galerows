# Galerows na web e na tela de início

Plano proposto em 19/12/2026. O lançamento dos dez jogos independe da validação das salas por Wi-Fi.

## Decisão de produto — multiplayer exclusivamente local

A hospedagem estática entrega e atualiza o site e a PWA. Depois do preparo de cada aparelho, criar, entrar, jogar, reconectar e encerrar devem funcionar sem internet. O telefone anfitrião controla a sala e o placar. Sem banco remoto, servidor externo de partidas ou de sinalização, STUN/TURN externos ou alternativa de jogo pela internet. A rede pode ter internet, mas o jogo deve usar somente a rede local.

## Experiência de quem joga

- Na página inicial, destacar **Jogar agora** e **Instalar no celular**. Conservar App Store e Google Play como “Em breve” enquanto não houver links públicos. Atualizar também menu, perguntas frequentes e rodapé.
- Jogar agora abre o catálogo diretamente, sem exigir instalação. Instalar chama a confirmação do navegador quando disponível. No iPhone, abrir a página do jogo no Safari e orientar Compartilhar → Adicionar à Tela de Início → Abrir como App da Web → Adicionar. Se o navegador exigir outra ação, explicar o caminho disponível e manter Jogar agora acessível. Cancelar nunca bloqueia o jogo.
- Ao abrir pelo ícone, entrar nos jogos. Dentro do app instalado, esconder a oferta de instalação. Separar o estado da instalação do estado “Pronto para jogar offline”.
- Oferecer “Neste celular” para os modos locais. Na Adedonha, cada pessoa pode abrir sua folha e importar os temas por QR. As respostas continuam independentes. Exibir “Em rede local” apenas nas plataformas e jogos validados.

## 1. Preparar a versão web

Tomar a main local 3b35914 como referência da distribuição 1.0.9. Continuar exclusivamente na branch existente `feat/web-pwa-20261219`. Preservar as alterações da raiz original e a implementação iOS separada. Seguir o [cronograma e ponto de retomada](cronograma-web.md).

Manter o GitHub Pages e a base /Galerows/ do fluxo deploy-pages.yml. Proposta de entrada única com rotas por fragmento na web, /Galerows/ para apresentação e /Galerows/#/jogar para o catálogo. Assim, atualizar uma rota não exige reescrita no servidor. Manter a navegação nativa. Revisar src/main.tsx, src/app/appMode.ts, App.tsx, links de convite e caminhos absolutos de imagens, áudio e conteúdo. Carregar os módulos do jogo sob demanda na primeira visita ao site. Verificar que as APIs de loja, anúncios e plugins nativos não bloqueiam a web.

**Aceite** — validar o build de produção servido no subdiretório real. Abrir, atualizar, voltar e compartilhar rotas em Safari e Chrome. Confirmar que o app nativo ainda inicia direto no catálogo e que as salas Android continuam disponíveis na configuração de teste.

## 2. Instalar e jogar offline

Completar public/site.webmanifest com identidade estável, escopo sob /Galerows/ e início no catálogo. Validar os ícones existentes. Usar o mesmo manifesto na landing e no jogo. Registrar o service worker somente na web e limitar seu controle ao projeto. Preparar os arquivos offline ao entrar nos jogos ou solicitar instalação, evitando baixar o catálogo inteiro para quem só visita a landing.

Incluir interface, módulos carregados sob demanda, imagens, sons, traduções e conteúdo dos dez jogos. Verificar o pacote antes de anunciar disponibilidade offline. Oferecer nova tentativa em caso de falha ou remoção dos dados pelo navegador. Aplicar atualizações entre partidas. Preservar configurações, favoritos, jogadores e ranking locais. Não guardar convites, segredos da sala ou respostas privadas no cache de arquivos.

**Aceite** — após o primeiro preparo conectado, fechar, ativar modo avião, abrir pelo ícone e iniciar inclusive jogos nunca abertos. Completar uma partida de cada jogo em Android/Chrome e iPhone/Safari, incluindo a versão instalada. Testar recusa de câmera e instalação, retorno do segundo plano e atualização sem interromper partida. Conferir também navegador desktop.

| Jogos | Verificação específica |
| --- | --- |
| Impostor da Palavra, Cidade Dorme e Pista Única | Passagem do aparelho e sigilo das telas individuais |
| Adedonha | Duas folhas independentes, QR de temas e alternativa manual |
| Quem Sou Eu, Mímica e Dica Proibida | Cronômetro, orientação da tela e controles por toque |
| Última Pista, Nem Ferrando e Top 10 | Conteúdo offline, condução da rodada e resultados |

## 3. Provar a rede local antes de prometer suporte

Primeiro testar dois navegadores com a aplicação já carregada, no mesmo Wi-Fi sem acesso à internet e com dados móveis desligados. Usar WebRTC DataChannel, sem servidor externo de sinalização, STUN ou TURN em qualquer etapa. Trocar oferta e resposta completas por QR nos dois sentidos, aguardando candidatos locais. Medir se os dados cabem e são legíveis, testar QR em partes se necessário. Um código curto sozinho não transporta os dados de conexão. Um visitante sem o app carregado ainda precisa de acesso inicial ao site.

Testar Chrome Android ↔ Safari iPhone invertendo o anfitrião, depois repetir com ambos instalados. Verificar restrições de rede, resolução de endereços locais, permissão de câmera e isolamento entre clientes do roteador. Registrar tempo de entrada, falhas e recuperação. Testar também redes distintas com internet ativa, VPN e troca de Wi-Fi para dados móveis. Exigir que a partida não se estabeleça ou pause quando não for possível confirmar um caminho local. Candidatos ICE do tipo host podem incluir interfaces virtuais e endereços roteáveis. Desligar STUN/TURN e usar QR não comprovam que os aparelhos estão na mesma rede. Avaliar quais dados o navegador expõe para restringir a conexão. Se não for possível garantir a restrição, manter salas web desativadas e preservar os modos em um celular e a LAN nativa.

## 4. Integrar as partidas

Se o ensaio funcionar, separar a comunicação nativa de RoomSessionProvider. Reutilizar AuthoritativeRoomRuntimeV2, RoomCoordinatorV2 e os módulos de jogo. Manter uma conexão de cada convidado com o anfitrião. Validar a identidade da conexão pelo convite, expirar convites, limitar mensagens e enviar somente a visão de cada jogador. Não desativar a validação TLS dos aplicativos. Salas web e salas nativas permanecem separadas até existir comunicação compatível testada.

1. Impostor da Palavra com três aparelhos. Validar papéis privados, votação, resultado e retorno à sala.
2. Pista Única com os mesmos participantes. Verificar pistas privadas, deduplicação e soma de pontos.
3. Cidade Dorme com quatro ou mais aparelhos. Conferir ações noturnas, papéis, votação e encerramento.

**Aceite** — repetir os três jogos na mesma sala com quatro participantes e conferir placar acumulado. Testar convidado desconectado, tela bloqueada, retorno do anfitrião, convite vencido e encerramento da sala. Definir o comportamento quando o navegador suspender o anfitrião. Liberar apenas combinações comprovadas. Avaliar salas mistas com aplicativos nativos em etapa independente.

## Referências técnicas

[Instalação pela interface do site](https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/How_to/Trigger_install_prompt) · [Safari no iPhone](https://support.apple.com/guide/iphone/open-as-web-app-iphea86e5236/ios) · [Canais WebRTC](https://developer.mozilla.org/en-US/docs/Web/API/WebRTC_API/Using_data_channels) · [Negociação da conexão](https://developer.mozilla.org/en-US/docs/Web/API/WebRTC_API/Signaling_and_video_calling)
