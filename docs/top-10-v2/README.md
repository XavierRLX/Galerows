# Top 10 V2 • Conteúdo e curadoria

Para a versão integrada consulte [a experiência, os testes visuais e o procedimento de recuperação](experiencia.md). Os números abaixo registram a etapa de curadoria.

A edição de 26/12/2026 tem 100 cartas com dez respostas cada. O aplicativo inclui o mesmo jogo em português brasileiro, inglês americano e espanhol latino-americano. A [auditoria da V1](auditoria.md) registra as decisões sobre as 50 originais. O [inventário](inventario.md) reúne perguntas, posições, valores, variações de nomes, períodos e referências das 1.000 respostas da V2.

| Tema | Fácil | Intermediária | Difícil | Total |
|---|---:|---:|---:|---:|
| Cinema, séries e desenhos | 7 | 4 | 1 | 12 |
| Música | 5 | 4 | 1 | 10 |
| História | 2 | 4 | 2 | 8 |
| Geografia | 4 | 4 | 2 | 10 |
| Brasil e cultura brasileira | 6 | 3 | 1 | 10 |
| Gastronomia | 4 | 3 | 1 | 8 |
| Games e nostalgia | 4 | 3 | 1 | 8 |
| Esportes | 5 | 4 | 1 | 10 |
| Animais e natureza | 3 | 4 | 1 | 8 |
| Ciência e tecnologia | 1 | 3 | 2 | 6 |
| Curiosidades e cotidiano | 4 | 4 | 2 | 10 |
| **Total** | **45** | **40** | **15** | **100** |

## O que conta como acerto

O mediador aceita o nome local, o título original ou um apelido que identifique uma única resposta. Em uma lista de temporadas, pedir o número quando a série aparecer mais de uma vez. Um par de jogos agrupado pela editora ocupa uma única posição. Siglas de aeroportos e símbolos químicos também identificam respostas.

A posição 1 vale 10 pontos e a 10 vale 1. Evitamos ordenar empates por preferência, ano alheio ao critério ou ordem alfabética. Em Paris 2024 a classificação considera ouro, prata e bronze em sequência. Na Copa do Brasil, em Wimbledon e no Super Bowl, a pergunta compara a última vitória de cada campeão. Na carta 42, a massa distingue os planetas anões sem depender de estimativas muito próximas de raio. Quando a fonte publica apenas a ordem, o valor é a posição oficial ou cronológica, sem inventar uma contagem.

A dificuldade estima quantos nomes o grupo deve reconhecer logo no primeiro palpite. A seleção alterna épocas, tentativas por memória e resultados que permitem descobrir algo durante a revelação. A [descrição pública de uma partida do NetoLab](https://gridvids.com/canal-netolab/uma-disputa-insana-e-top) serviu apenas para observar a alternância entre temas e a importância de explicar a pontuação. Não houve reprodução de cartas ou análise integral do vídeo.

## Como conferir as fontes

A data de consulta foi 26/12/2026. O ano indicado na pergunta prevalece sobre o ano de consulta. As páginas dinâmicas podem mudar. Os números registrados no baralho representam o corte indicado, sem atualização automática.

- **Dados tabulares.** No IBGE, ordenar a população residente da tabela 4709 por UF ou município. No Banco Mundial, excluir agregados regionais e econômicos pela [lista de economias](https://api.worldbank.org/v2/country?format=json&per_page=400). Manter apenas observações publicadas no ano, sem completar lacunas com outros anos. A carta 51 inclui territórios e restringe a comparação às observações disponíveis.
- **Produção.** No arquivo normalizado da FAO, filtrar 2024, o item indicado em cada fonte e Production em toneladas ou Stocks em animais. Excluir totais regionais e o agregado China para não contar também suas partes. A carta 43 usa a coluna 2024/25 de Production do USDA. Não misturar dados da safra com toneladas do ano civil.
- **Alimentos.** Nas cartas 106 e 107, dividir os gramas publicados pela FDA pelo peso da porção em gramas e multiplicar por 100. Arredondar o resultado a duas casas. É uma estimativa baseada nas porções da tabela americana.
- **Ciência.** Usar as estimativas centrais do JPL. Para massa, multiplicar os números da coluna de planetas por um milhão para usar a unidade dos planetas anões. As cartas 103 e 104 comparam somente os animais dos conjuntos identificados, cada qual com sua amostra.
- **Entretenimento.** Usar bilheteria nominal do The Numbers e sua categoria de animação digital. Na Netflix, usar visualizações em 91 dias e separar temporadas. No Google, usar a ordem de crescimento destacada em Year in Search do Brasil. Na Billboard, a carta 79 percorre as semanas e guarda a primeira ocorrência de cada líder em 2024.
- **Compilações.** 59 cartas referenciam uma revisão específica da Wikipédia. A URL preserva o identificador da revisão lida. Essas listas são fontes secundárias. Para estradas e ferrovias, os anos das medições variam entre países. As listas de vendas de consoles, jogos e franquias dependem dos totais divulgados e do agrupamento adotado na tabela. A escala de medição da costa na carta 101 é a do WRI.
- **Controle editorial.** Conferir as dez linhas, a primeira excluída quando publicada e o sentido da comparação. A fonte indicada vale para todas as posições da carta. A verificação automática não julga o mérito da fonte nem a tradução de nomes próprios. Na revisão em lote dos links permanentes, houve respostas HTTP 429 e tempo esgotado. As tabelas foram lidas na coleta original e os links permanentes foram extraídos dessas páginas.

## Atualização e compatibilidade

Editar os [três JSONs locais](../../src/features/top-10/content/decks/) diretamente. O manifesto continua no schema 1 e o conteúdo usa version 2. O enunciado contém o critério. Os campos category, difficulty, direction, unit, source, url e period complementam os campos originais. Cada resposta traz value numérico e note localizado. aliases e curiosity são opcionais.

Manter o ID para o mesmo assunto, retirar IDs de propostas descartadas e usar um número novo ao trocar de assunto. O número mais alto não é a quantidade de cartas. Para mudar o significado de um gabarito já publicado, incrementar a versão e preservar a anterior para retomada. Os arquivos de [compatibilidade](../../src/features/top-10/content/legacy/) são os três baralhos de 44ab3e2 compactados sem mudança de dados. Só são carregados para sessões V1. O descarte volta à edição atual. Um override V1 não toma o lugar da V2 em novas partidas.

As referências são texto local. A partida não faz consultas às fontes. Rodar `npm run test:content`, `npm test`, `npm run lint` e `npm run build` ao alterar o baralho. Conferir a versão, os grupos de dificuldade e as traduções antes de atualizar o inventário.

## Próxima etapa

A missão visual pode usar a dificuldade, as alternativas e as curiosidades sem recalcular a ordem nas telas. Testar rótulos longos, revelação progressiva e leitura em celulares pequenos com grupos reais. A distribuição de dificuldade ainda não foi calibrada em partidas com famílias. A publicação definitiva permanece fora desta etapa.

## Evidências da execução

Base de trabalho `origin/main` em `44ab3e2`. O ajuste de inicialização iOS ficou no commit separado `827d45c`. O SDK de anúncios abortava o processo com `GADInvalidInitializationException` por falta de ID. Foi adotada a lista de plugins da versão gratuita de `feat/ios-lan-multiplayer-20261117`, sem os SDKs nativos de anúncios e compras. As dependências JavaScript continuam instaladas. A branch de desenvolvimento iOS e as outras worktrees não foram modificadas.

| Verificação | Resultado |
|---|---|
| Linha de base | 1.135 testes em 178 arquivos. 26 testes de conteúdo |
| Conteúdo V2 | 30 testes de conteúdo. Verificados contagens, distribuição, IDs, posições, igualdade entre idiomas, valores em ordem estrita, duplicatas, fonte, período, fallback e leitura sem fetch |
| Sessões | Retomada com pontos V1, override antigo, descarte, partida V2, retomada, fila de 101 cartas e proteção contra repetição no início de um novo ciclo |
| Inventário | 100 IDs, 100 links, 1.000 respostas, 50 decisões de auditoria e referências internas conferidas. Os três arquivos V1 coincidem com os objetos JSON da base |
| PWA | `scripts/smoke-web.mjs` em loopback com Chrome. 224 arquivos verificados. Abertura a frio sem rede do catálogo e dos dez jogos, inclusive URLs com parâmetros |
| Partida offline | Execução local ampliada do teste de navegador. 100 cartas na entrada, duas pessoas, gabarito, 10 pontos, segunda rodada e resultado com a vencedora. 140 respostas do navegador, zero erros |
| Android | `npx cap sync android`, `./gradlew assembleDebug` e abertura a frio do [hub no emulador](evidencias/android.png) em modo de leitura |
| iOS | `npx cap sync ios`, `xcodebuild` Debug sem assinatura e [hub no simulador iPhone 17 Pro, iOS 26.4](evidencias/ios.png) após o ajuste |
| Pacotes | Quatro telas, módulo de conteúdo e três arquivos de retomada comparados byte a byte em web, APK e app do simulador |
| Escopo nativo | Verificação de abertura e empacotamento. A partida completa foi exercitada no Chrome. Não houve ensaio em aparelhos físicos, publicação nas lojas ou deploy público |

O agregado SHA-256 verificado em loopback foi `a5a9ab48d6da265c0bbd76ebee1722b0b27953a2fb47ec825fc2345ccc291add`. O módulo empacotado do Top 10 mede 316.305 bytes antes da compressão e cerca de 85 kB em gzip. As três traduções antigas são carregadas sob demanda para retomada.

### Resultado e integração

A execução final de `npm test -- --maxWorkers=4` passou nos 1.140 testes dos 178 arquivos. Uma execução simultânea aos simuladores havia falhado ao esperar o título da Mímica. A repetição com os simuladores fechados passou sem mudar esse teste. ESLint, TypeScript e build Vite passaram.

O commit de conteúdo é `760076f`. Durante o trabalho, a branch visual `feat/top10-v2-ux-20261226` chegou a `f00f7ce`. A configuração nativa resultante coincide com a dessa branch, inclusive o arquivo de resolução do SwiftPM alinhado em `81ea36c`. Para testar a integração, foi exportada a árvore temporária de `git merge-tree --write-tree`, sem fazer merge nas branches. Nessa combinação passaram os 20 testes do Top 10, o build com 30 testes de conteúdo e a verificação offline em Chrome com 227 arquivos. O resultado permanece local para a revisão visual.
