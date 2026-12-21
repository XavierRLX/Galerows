# W8 • Publicação do Galerows Web

## Fase 4 em 21/12/2026 — merge e publicação suspensos

**GO para QA independente da RC3. NO-GO para merge e publicação.** A aprovação anterior não cobre esta candidata. Aguardar o parecer de A e a autorização explícita do orquestrador. O PR #3 continua aberto. O orquestrador informou que a titularidade de galerows.com.br foi verificada no GitHub e o TXT propagou. Manter o registro. O apontamento final cabe ao orquestrador após o aceite.

Na homologação, conferir em dois perfis separados, um para cada base. Dentro de cada perfil, abrir duas abas da mesma origem. Preparar o pacote e iniciar Impostor na primeira aba. Apagar os dados na segunda e iniciar outra partida. A primeira deve voltar ao catálogo. Recarregar e retomar a segunda partida sem ressuscitar a anterior. Repetir com a rede bloqueada após o preparo. Verificar limpeza parcial e total, inclusive preservação de idioma e avisos apenas na parcial. Testar também a entrada a frio com query pelo smoke abaixo.

### Histórico de 20/12/2026

O Executor A aprovou W7 `03f03720a4cd9d12ca6727bfd8eb8bcd7f0daaa1` (122/122, 40/40 offline e 16/16 rollback) e W8 (16/16 fixtures, 2/2 smokes, 436 arquivos, 20 aberturas offline e 3/3 controles negativos). W5-01 resolvido. Mantemos dez jogos locais e salas web desativadas.

O PO autorizou a integração e o lançamento em etapas. O orquestrador suspendeu merge e publicação na fase 3. O orquestrador confirmou GitHub Actions como fonte de Pages, domínio personalizado vazio e landing ativa. O desafio de titularidade foi criado no perfil. A inserção do TXT aguarda a transição do Registro.br.

O PO adiou os testes em telefones. Eles não bloqueiam a preparação automatizada nem são pré-condição obrigatória do PO para a publicação. O aceite de release deve registrar esse risco. O smoke usa Chrome desktop com rede bloqueada pelo navegador. Não comprova instalação no sistema, modo avião físico, persistência no WebKit, retenção sob pressão de espaço ou comportamento ao trocar de aplicativo.

## 1. Conferências locais e identificação da versão

Executar na raiz do worktree web com Node 22 atualizado e Chrome ou Chromium instalado. Aponte `CHROME_BIN` ao executável caso esteja fora do caminho padrão. O smoke usa um perfil novo em `w8.local/`, encerra e reabre o processo e remove somente o perfil criado pela própria execução. Não requer login, dependências npm novas ou Safari.

```sh
# Entre no worktree web existente antes de executar.
test "$(git branch --show-current)" = feat/web-pwa-20261219 || exit 1
git status --short --branch
git log -1 --oneline
export ROOT_SHA=b3ee62d0a45b995e4e7a2182b32184b2f9e57367308ce32c73abe2dfe474909d
export PAGES_SHA=f1057ca8aac913845cce13971643e582f859f79a2169dac64c71b6da1aa27ec6
node --test scripts/smoke-web.check.mjs
```

Os hashes acima são da RC3 para ensaio. Recuperar os dois diretórios congelados da seção RC3 do cronograma, ausentes em um checkout novo. Verificar os hashes antes do uso. Se os previews ainda não estiverem ativos, iniciar cada comando em um terminal separado no worktree com as dependências instaladas. Não substituir servidores existentes.

```sh
node_modules/.bin/vite preview --host 127.0.0.1 --strictPort --port 4888 --base=/ --outDir w8.local/rc3/root-final
node_modules/.bin/vite preview --host 127.0.0.1 --strictPort --port 4887 --base=/Galerows/ --outDir w8.local/rc3/pages-final
```

No terminal com as variáveis exportadas acima, executar após confirmar os dois endereços.

```sh
node scripts/smoke-web.mjs http://127.0.0.1:4888/ "$ROOT_SHA"
node scripts/smoke-web.mjs http://127.0.0.1:4887/Galerows/ "$PAGES_SHA"
```

Para conferir os diretórios congelados sem escrever neles, comparar o resultado abaixo com os valores aprovados.

```sh
for v in root pages; do
  (cd "w8.local/rc3/$v-final" && find . -type f -print0 | LC_ALL=C sort -z | xargs -0 shasum -a 256 | shasum -a 256)
done
```

O smoke exige a URL exata, com barra final. Fora de loopback só aceita os dois destinos HTTPS abaixo e exige redirecionamento direto de HTTP para HTTPS no mesmo host e caminho. Não segue redirecionamentos de recursos. Verifica entrada, política, canonical, manifesto, identidade, escopo, ícones, worker, inventário, tipos essenciais, bytes e digest dos 216 recursos e o agregado dos 218 arquivos esperados. Não enumera arquivos extras no servidor. O SHA aprovado deve vir da homologação, nunca do próprio site testado.

Em modo completo também verifica os links de privacidade, preparo, controlador e cache da versão, retorno ao catálogo em 13 caminhos restritos e dez telas iniciais a frio sem rede. Também reinicia o Chrome offline na base e em index.html com `?utm_source=share#/jogar` e confere que não existem chaves com query no cache. Falhas HTTP, console, integridade e dependência de rede no fluxo offline encerram com código diferente de zero. Exigir `PASS HTTP + CHROME`. A opção `--http-only` limita o teste à distribuição e não substitui o ensaio completo. O roteiro não conclui partidas nem testa instalação pelo ícone.

## 2. Histórico do preflight anterior ao PR #3

Em 20/12/2026, o conector GitHub informou `main` em `3b359142c0a133fbe85bb2099f7934c2440652c5`, igual às referências locais main e origin/main. A comparação com W7 deu zero commits exclusivos em main e sete na candidata. O commit documental W8 é posterior a essa contagem. O blob remoto do workflow era `d65e49d7d69610a90650b806e2620c1cb594a478`, igual ao de main local. **Esse workflow antigo publica automaticamente no push para main**, fixa `/Galerows/` e a política antiga. Não integrar partes da versão antes da proteção de W7.

A landing antiga em [Pages](https://xavierrlx.github.io/Galerows/) respondeu 200 com o título de lojas em breve. O GET público de metadados de Pages respondeu 404. Não foi possível confirmar fonte, permissões, domínio configurado, ambiente, proteção ou certificado. Não interpretar a resposta como ausência do site. O resolvedor local informou NS `a.auto.dns.br.` e `b.auto.dns.br.`, sem respostas A ou AAAA no ápice e NXDOMAIN para www. O acesso ao domínio raiz falhou com ENOTFOUND. Esses dados são um retrato do resolvedor, sem comprovação pública de DNS ou HTTPS do novo domínio.

Não houve diferença direta entre main e W7 em android, ios, capacitor.config.ts ou dependências. Os históricos locais paralelos de hub e iOS têm sobreposição com W7 em dez caminhos compartilhados de rotas, catálogo e idiomas. A análise foi sobre commits, sem inspecionar arquivos não salvos das outras árvores. Não incorporar essas branches à publicação web. Qualquer integração posterior precisa rever o bootstrap, a seleção web/nativa, os links e a distribuição do Impostor.

## 3. Integração e validação remota — somente após autorização

1. Obter o aceite de A para o SHA candidato, a decisão do orquestrador e autorização do responsável para push, PR, integração e CI. Revalidar no GitHub o proprietário, a proteção de main, a fonte de Pages e todos os gatilhos de publicação. Se não for possível confirmar a preservação da landing, parar antes de integrar.
2. Identificar e preservar a **distribuição efetivamente publicada** da landing anterior, seu commit, configuração e hashes. Se o artefato tiver expirado, reconstruir e homologar separadamente antes do corte. Guardar também os conjuntos completos W5, W7, RC2 e RC3 de ambas as bases fora da máquina de ensaio, com acesso aprovado. Não depender de um endereço Pages que poderá redirecionar.
3. Com a autorização acima, usar estes comandos no worktree web. Se o SHA remoto mudar, parar, atualizar a comparação e repetir a revisão. Não forçar envio nem buscar conteúdo das outras árvores.

```sh
git ls-remote origin refs/heads/main
git rev-list --left-right --count 3b359142c0a133fbe85bb2099f7934c2440652c5...HEAD
git diff --check 3b359142c0a133fbe85bb2099f7934c2440652c5..HEAD
git diff --name-only 03f0372..HEAD
git diff 3b35914..HEAD -- .github/workflows/deploy-pages.yml
git push origin HEAD:refs/heads/feat/web-pwa-20261219
```

4. No GitHub, revisar o PR #3 dessa branch para main. Revisar a alteração integral com o controle de publicação. Conferir proteções e checks e integrar pela interface apenas mediante aceite de merge. Se a política do repositório exigir outra sequência, suspender a integração até confirmação. Conferir que o workflow em main contém a guarda de SHA-256 da W8 e que o push validou sem upload ou deploy.
5. Em **Actions → Validate or deploy GitHub Pages → Run workflow**, selecionar `main`, destino `root` e deixar `publish_url` e `expected_sha256` vazios. Repetir para `pages`. Conferir `npm ci`, suíte, build e hash agregado. O [disparo manual](https://docs.github.com/en/actions/how-tos/manage-workflow-runs/manually-run-a-workflow) depende da versão do workflow disponível na branch padrão. Não autorizar publicação de SHA diferente sem investigar, obter o artefato correspondente e repetir QA. O workflow recompila no disparo de publicação. Conferir que main não avançou, revisar o digest novamente e usar aprovação do ambiente, se configurada. A confirmação de URL no workflow não substitui a autorização humana.

## 4. Domínio e continuidade — autorização separada para Pages, DNS e TLS

1. Registrar os valores e TTL existentes, o destino anterior e o procedimento de retorno. Se houver uma origem ativa, manter o serviço durante a propagação e planejar com pelo menos um TTL de antecedência. Uma alteração do domínio em Pages pode redirecionar a URL antiga antes do certificado novo. Para continuidade estrita, garantir uma landing independente previamente validada. Sem essa alternativa, adiar ou obter aceite explícito da janela.
2. Em Settings → Pages do proprietário correto, conferir a [verificação de titularidade](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/verifying-your-custom-domain-for-github-pages). Usar **exatamente** o nome e o conteúdo TXT fornecidos pelo GitHub, sem copiá-los para logs. Com autorização do titular, criar o TXT, confirmar na interface e mantê-lo. Substituir a variável abaixo somente pelo nome completo fornecido. A consulta conta respostas sem imprimir o desafio.

```sh
dig +short NS galerows.com.br
dig +short TXT "${TXT_NAME:?defina o nome fornecido pelo GitHub}" | wc -l
dig +short A galerows.com.br
dig +short AAAA galerows.com.br
dig +short CNAME www.galerows.com.br
```

3. Confirmar a fonte GitHub Actions no repositório. Vincular `galerows.com.br` em Settings → Pages **antes** do apontamento, no corte coordenado. O fluxo Actions não depende de arquivo CNAME. Reconfirmar a [tabela oficial](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site) no momento da intervenção. Não modificar registros de e-mail, TXT existentes ou usar curingas.

| Nome | Tipo | Valores previstos após autorização |
| --- | --- | --- |
| `@` | A | `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153` |
| `@` | AAAA se IPv6 aprovado | `2606:50c0:8000::153`, `2606:50c0:8001::153`, `2606:50c0:8002::153`, `2606:50c0:8003::153` |
| `www` | CNAME se aprovado | `xavierrlx.github.io.` após reconfirmar proprietário, sem caminho |

## 5. Publicação manual e verificação — requer aprovação explícita do corte

A escolha de base muda o artefato servido no mesmo site GitHub Pages. **Não publicar os dois destinos em sequência.** Para domínio próprio, coordenar o deploy de raiz logo após o vínculo e antes de encaminhar tráfego ao novo destino. Para preservar a publicação de projeto sem domínio próprio, usar apenas a opção de projeto.

| Modo | Branch | target | publish_url | expected_sha256 |
| --- | --- | --- | --- | --- |
| Validação | main | root ou pages | vazio | vazio |
| Domínio próprio | main | root | `https://galerows.com.br/` | valor de `ROOT_SHA` |
| Projeto sem domínio personalizado | main | pages | `https://xavierrlx.github.io/Galerows/` | valor de `PAGES_SHA` |

Executar `node --test scripts/pages-guard.check.mjs` antes da integração. Para publicação, inserir o digest homologado da base como 64 caracteres hexadecimais minúsculos. O workflow rejeita confirmação incompleta e só libera upload e deploy após comparar o pacote recompilado. Em validação, comparar manualmente o agregado impresso com a seção 1 e verificar que upload e deploy foram pulados. Uma divergência bloqueia o corte e exige investigação e nova homologação. Nunca substituir o valor aprovado pelo do log para destravar a publicação.

Usar o mesmo menu de Actions da seção 3 e registrar SHA, hash e resultado. Após o sucesso, aplicar os registros aprovados, conferir os autoritativos e resolvedores independentes, aguardar emissão e [exigir HTTPS](https://docs.github.com/en/pages/getting-started-with-github-pages/securing-your-github-pages-site-with-https). A opção pode levar até 24 horas. Validar nomes, cadeia, redirecionamentos, ausência de loops e conteúdo misto. Nunca ignorar erros TLS.

Executar **somente** o smoke do destino ativo, com as variáveis da seção 1. A verificação de www é adicional e só se aplica quando esse nome estiver configurado.

```sh
# Domínio próprio
node scripts/smoke-web.mjs https://galerows.com.br/ "$ROOT_SHA"
curl -fsSIL --max-redirs 4 https://www.galerows.com.br/
# Alternativa para projeto sem domínio personalizado
node scripts/smoke-web.mjs https://xavierrlx.github.io/Galerows/ "$PAGES_SHA"
```

Não anunciar antes do smoke completo. Repetir após um TTL e em 24 e 48 horas. Acompanhar disponibilidade da landing e política, TLS, cache, instalação, ranking e relatos de erro sem registrar nomes, sessões, QR ou convites. A troca de origem separa armazenamento e instalação. Não prometer migração automática do endereço antigo.

## 6. Retorno seguro

**NO-GO ou interrupção imediata** diante de autorização ausente, base trocada, hash divergente, perda de sessão, worker errado, sala LAN exposta, falha de certificado, recurso faltante ou smoke reprovado. Preservar a versão corrente se o erro ocorrer antes do deploy.

- Se apenas a landing anterior esteve em uso, restaurar distribuição, base e configurações arquivadas. Se for necessário desfazer o domínio, coordenar retorno da origem e do DNS com o titular e evitar apontamento órfão. Não remover a vinculação enquanto o DNS continuar apontando para Pages sem proteção.
- Se a PWA já atingiu clientes, preferir o último pacote íntegro com a proteção RC3 homologada na mesma origem, mesmo escopo e base, incluindo inventário, worker e módulos. **Não restaurar o workflow W5 nem fazer downgrade para W4.** W4 rejeita partidas parciais W5. Para uma reversão por código, preparar PR de recuperação preservando o workflow protegido, os scripts de guarda e o smoke. Preservar a proteção de privacidade e os testes associados. A receita histórica abaixo serve para simular compatibilidade com W5. A W5 raiz restaura temporariamente o canonical antigo da política.

### Ensaio e PR de recuperação

**Limite da reversão.** As versões até RC2 não verificam a geração da limpeza. Um cliente antigo aberto pode regravar informações. A RC3 não altera código já carregado em outras versões. Não aprovar downgrade em produção para esses pacotes só porque os formatos são compatíveis. Usar os passos de W5 apenas no ensaio isolado. Para recuperação real, manter a proteção da RC3, revalidar navegação com query e limpeza em duas abas, gerar e homologar os novos hashes e obter autorização de recuperação.

1. Comparar `git diff --name-status 4768ca0..HEAD -- src public vite.config.ts scripts/offline-worker.mjs scripts/offline-worker.test.mjs` e conferir a lista com o responsável. Usar cópia isolada para o ensaio. Nunca executar restauração sobre o candidato congelado.
2. Para W7 → W5, restaurar de `4768ca0` os arquivos `vite.config.ts`, `public/privacy.html`, `src/features/privacy/privacy.config.ts` e **`src/app/manifest.test.ts`**. O teste de manifesto W7 exige canonical e metadados que W5 não emite. Restaurar também o conjunto de testes de privacidade da W5. O arquivo `src/features/privacy/privacy.config.test.ts` surgiu na W7 e deve sair do PR de recuperação ou ser adaptado à precedência da configuração W5. Não desativar a suíte nem ignorar as falhas.
3. Para RC2 → W5 incluir ainda `scripts/offline-worker.mjs`, `scripts/offline-worker.test.mjs`, `src/app/App.tsx`, `src/i18n/index.ts`, `src/features/players/PlayersScreen.tsx` e `src/main.test.tsx` da W5. Se a base avançou, revisar o delta completo. W5 e W7 anteriores à RC2 têm a limitação de preparo em URLs com query. Avaliar esse risco e a privacidade entre abas antes de qualquer reversão.
4. Rodar `node --test scripts/pages-guard.check.mjs`, `npm test -- --maxWorkers=4`, `npm run typecheck`, `npm run lint` e ambos os builds em diretórios novos. Validar também os dois destinos na CI sem publicar. Comparar com os hashes **W5** do cronograma, nunca com os da RC3. Se divergirem, interromper e investigar inclusive os limites da varredura de CSS. Repetir o ensaio de sessão parcial, sessão encerrada, cache e preferências em cada base antes da decisão de recuperação.
5. Somente após revisão e autorização de recuperação, informar a URL exata e o SHA-256 homologado do artefato de recuperação da mesma base. Uma URL sem digest é rejeitada.

- Antes da recuperação, conferir os hashes W5 na [tabela W5](cronograma-web.md). Concluir partidas abertas, fechar as abas e reabrir. Conferir cache ativo, sessão parcial, resultado, preferências e início offline. Não apagar dados nem forçar recarga de partidas. O smoke atual rejeita deliberadamente a metadata antiga da W5. Para W5, usar o ensaio compatível descrito no cronograma e conferir localmente os artefatos completos. Se necessário, restaurar a versão validada com a proteção da RC3 antes de iniciar outra partida.

## 7. Checklist físico posterior definido pelo PO

- Android Chrome e iPhone Safari em HTTPS, registrar sistema, navegador e dispositivo sem identificadores pessoais.
- Instalar pelo fluxo disponível, abrir pelo ícone e conferir catálogo, privacidade e ausência de salas web.
- Preparar os dez jogos, fechar o processo, ativar modo avião e reabrir. Jogar, alternar de app e retomar com os papéis ocultos.
- Conferir atualização entre partidas, retorno compatível, espaço reduzido, remoção do cache, recuperação e persistência de jogadores, idioma, favoritos e ranking.
- Registrar falhas e decidir correção ou retorno conforme o impacto. Até essa execução, comunicar apenas o resultado desktop automatizado.
