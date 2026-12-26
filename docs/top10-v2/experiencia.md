# Top 10 V2 · Partida local

## Como jogar

Escolha **Jogar** no Top 10. Selecione de 2 a 12 pessoas da Minha Galera ou adicione convidados. A primeira pessoa selecionada na ordem da lista começa como mediadora. Você pode trocar o nome no seletor antes de iniciar.

Em **Equipes**, Azul e Rubi recebem os participantes alternadamente. Edite os nomes e a distribuição se quiser. Com mais de duas pessoas, use **+ Equipe** para criar mais times. Cada pessoa precisa estar em um único time e cada time precisa de alguém.

Comece com uma rodada por pessoa ou equipe. O seletor também permite duas ou três. Quatro participantes no individual com duas rodadas jogam oito cartas. A mediação passa para a próxima pessoa ou equipe a cada carta.

1. O mediador lê a pergunta em voz alta. As posições começam fechadas.
2. Com a tela virada para si, toca em **Ver gabarito** e seleciona o palpite correto.
3. Escolhe quem acertou ou revela sem pontuar. O mediador fica fora da disputa nessa carta.
4. A primeira posição vale 10 pontos, a segunda vale 9 e assim por diante até a décima, que vale 1. Cada posição pontua uma vez. Toque em uma posição aberta para rever os detalhes.
5. **Encerrar carta** permite avançar mesmo com posições fechadas. O resumo mostra os ganhos da rodada e o total acumulado.
6. No fim, confira a classificação e o histórico. **Jogar novamente** reaproveita a mesa para edição. **Voltar ao Hub** encerra a sessão.

Use a seta de retorno durante a partida para sair e continuar depois. Descartar a partida na entrada pede confirmação. Na web, prepare o modo offline no hub antes de desconectar.

## Implementação e limites

As quatro rotas originais permanecem intactas. As fases persistidas continuam em `top10.session.ts` e `top10.store.ts`. O gabarito existe apenas enquanto o diálogo privado está aberto. O aplicativo fecha o diálogo ao perder foco, entrar em segundo plano ou sair da página. O baralho continua disponível no pacote local para uso offline. Essa privacidade protege a dinâmica de quem compartilha o aparelho.

`Top10Stage` desconta os insets do AppShell. WebViews Android que informam zero recebem proteção superior de 24 px. O ranking usa duas colunas, ou cinco em paisagem baixa e larga. Listas grandes, zoom e textos longos podem rolar dentro da tela. Ações no rodapé ficam separadas dessa rolagem.

O build nativo iOS usa os mesmos seis plugins do MVP Android. A lista foi extraída da configuração iOS de 72bef6a após reproduzir a exceção de inicialização do Google Mobile Ads na base 44ab3e2. Os pacotes npm continuam instalados. A publicação pelo Pages atualiza apenas a web e a PWA.

## Publicação e recuperação

- Conferir a base remota, a revisão do baralho e o diff completo. Executar validações de conteúdo, testes, lint, typecheck, guardas do Pages e builds nas bases `/` e `/Galerows/`.
- Após a integração em main, verificar o run de push para `pages` e disparar `root` sem URL ou digest. Comparar o SHA-256 agregado das duas bases aos artefatos locais.
- Disparar o mesmo workflow em main com `target=root`, `publish_url=https://galerows.com.br/` e o `expected_sha256` verificado para a raiz. Conferir o deploy e executar `node scripts/smoke-web.mjs https://galerows.com.br/ DIGEST`.
- Em regressão, suspender novas publicações. Identificar a integração desta entrega e revertê-la em uma branch da main atual com `git revert -m 1 SHA_DO_MERGE` se houver commit de merge. Em fast-forward, reverter somente os commits desta entrega em ordem inversa. Preservar alterações concorrentes, preferências e dados locais.
- Repetir a validação nas duas bases, testar a retomada de sessão e publicar o artefato aprovado de recuperação pelo mesmo workflow. Conferir o inventário, o service worker e o modo offline após reabrir a PWA. A V1 não interpreta sessões criadas com o baralho V2. Não iniciar uma partida por cima de uma sessão que precise ser recuperada.

A referência anterior verificada foi [44ab3e2](https://github.com/XavierRLX/Galerows/actions/runs/51639677831), com 221 arquivos e SHA-256 agregado `32c50065a712b835f156ab4fbc68b2ae3e2078a7773575a4ca460817d4197301`. Revalidar o digest se houver outra mudança na main.
