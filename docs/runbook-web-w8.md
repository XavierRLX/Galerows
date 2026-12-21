# W8 • Publicação do Galerows Web

## Decisão de 20/12/2026

O Executor A aprovou W7 `03f03720a4cd9d12ca6727bfd8eb8bcd7f0daaa1` (122/122, 40/40 offline e 16/16 rollback) e W8 (16/16 fixtures, 2/2 smokes, 436 arquivos, 20 aberturas offline e 3/3 controles negativos). W5-01 resolvido. Mantemos dez jogos locais e salas web desativadas.

O PO autorizou a integração e o lançamento em etapas. A fase 2 permite merge condicionado às verificações e CI sem publicação. **Aguardar ordem de corte separada** para deploy, domínio, DNS e HTTPS. O orquestrador confirmou GitHub Actions como fonte de Pages, domínio personalizado vazio e landing ativa. O desafio de titularidade foi criado no perfil. A inserção do TXT aguarda a transição do Registro.br.

O PO adiou os testes em telefones. Eles não bloqueiam a preparação automatizada nem são pré-condição obrigatória do PO para a publicação. O aceite de release deve registrar esse risco. O smoke usa Chrome desktop com rede bloqueada pelo navegador. Não comprova instalação no sistema, modo avião físico, persistência no WebKit, retenção sob pressão de espaço ou comportamento ao trocar de aplicativo.

## 1. Conferências locais e identificação da versão

Executar na raiz do worktree web com Node 22 atualizado e Chrome ou Chromium instalado. Aponte `CHROME_BIN` ao executável caso esteja fora do caminho padrão. O smoke usa um perfil novo em `w8.local/`, encerra e reabre o processo e remove somente o perfil criado pela própria execução. Não requer login, dependências npm novas ou Safari.

```sh
cd /Users/renanxavier/Documents/GitHub/galerows/.worktrees/web-pwa-20261219
git status --short --branch
git log -1 --oneline
export ROOT_SHA=a7e7bbe956d371297300dfb9e45eb145e1cf3e22d4c2b792d761c68b92f23974
export PAGES_SHA=ad95992075ca5102c031070d136f33269badd0c7f24136f59ec4c817ee28d4a0
node --test scripts/smoke-web.check.mjs
node scripts/smoke-web.mjs http://127.0.0.1:4688/ "$ROOT_SHA"
node scripts/smoke-web.mjs http://127.0.0.1:4687/Galerows/ "$PAGES_SHA"
```

Para conferir os diretórios congelados sem escrever neles, comparar o resultado abaixo com os valores aprovados.

```sh
for v in root pages; do
  (cd "w7.local/$v-final" && find . -type f -print0 | LC_ALL=C sort -z | xargs -0 shasum -a 256 | shasum -a 256)
done
```

O smoke exige a URL exata, com barra final. Fora de loopback só aceita os dois destinos HTTPS abaixo e exige redirecionamento direto de HTTP para HTTPS no mesmo host e caminho. Não segue redirecionamentos de recursos. Verifica entrada, política, canonical, manifesto, identidade, escopo, ícones, worker, inventário, tipos essenciais, bytes e digest dos 216 recursos e o agregado dos 218 arquivos esperados. Não enumera arquivos extras no servidor. O SHA aprovado deve vir da homologação, nunca do próprio site testado.

Em modo completo também verifica os links de privacidade, preparo, controlador e cache da versão, retorno ao catálogo em 13 caminhos restritos e dez telas iniciais a frio sem rede. Falhas HTTP, console, integridade e dependência de rede no fluxo offline encerram com código diferente de zero. Exigir `PASS HTTP + CHROME`. A opção `--http-only` limita o teste à distribuição e não substitui o ensaio completo. O roteiro não conclui partidas nem testa instalação pelo ícone.

## 2. Histórico do preflight anterior ao PR #3

Em 20/12/2026, o conector GitHub informou `main` em `3b359142c0a133fbe85bb2099f7934c2440652c5`, igual às referências locais main e origin/main. A comparação com W7 deu zero commits exclusivos em main e sete na candidata. O commit documental W8 é posterior a essa contagem. O blob remoto do workflow era `d65e49d7d69610a90650b806e2620c1cb594a478`, igual ao de main local. **Esse workflow antigo publica automaticamente no push para main**, fixa `/Galerows/` e a política antiga. Não integrar partes da versão antes da proteção de W7.

A landing antiga em [Pages](https://xavierrlx.github.io/Galerows/) respondeu 200 com o título de lojas em breve. O GET público de metadados de Pages respondeu 404. Não foi possível confirmar fonte, permissões, domínio configurado, ambiente, proteção ou certificado. Não interpretar a resposta como ausência do site. O resolvedor local informou NS `a.auto.dns.br.` e `b.auto.dns.br.`, sem respostas A ou AAAA no ápice e NXDOMAIN para www. O acesso ao domínio raiz falhou com ENOTFOUND. Esses dados são um retrato do resolvedor, sem comprovação pública de DNS ou HTTPS do novo domínio.

Não houve diferença direta entre main e W7 em android, ios, capacitor.config.ts ou dependências. Os históricos locais paralelos de hub e iOS têm sobreposição com W7 em dez caminhos compartilhados de rotas, catálogo e idiomas. A análise foi sobre commits, sem inspecionar arquivos não salvos das outras árvores. Não incorporar essas branches à publicação web. Qualquer integração posterior precisa rever o bootstrap, a seleção web/nativa, os links e a distribuição do Impostor.

## 3. Integração e validação remota — somente após autorização

1. Obter o aceite W7 de A, a decisão do orquestrador e autorização do responsável para push, PR, integração e CI. Revalidar no GitHub o proprietário, a proteção de main, a fonte de Pages e todos os gatilhos de publicação. Se não for possível confirmar a preservação da landing, parar antes de integrar.
2. Identificar e preservar a **distribuição efetivamente publicada** da landing anterior, seu commit, configuração e hashes. Se o artefato tiver expirado, reconstruir e homologar separadamente antes do corte. Guardar também os conjuntos completos W5 e W7 de ambas as bases fora da máquina de ensaio, com acesso aprovado. Não depender de um endereço Pages que poderá redirecionar.
3. Com a autorização acima, usar estes comandos no worktree web. Se o SHA remoto mudar, parar, atualizar a comparação e repetir a revisão. Não forçar envio nem buscar conteúdo das outras árvores.

```sh
git ls-remote origin refs/heads/main
git rev-list --left-right --count 3b359142c0a133fbe85bb2099f7934c2440652c5...HEAD
git diff --check 3b359142c0a133fbe85bb2099f7934c2440652c5..HEAD
git diff --name-only 03f0372..HEAD
git diff 3b35914..HEAD -- .github/workflows/deploy-pages.yml
git push origin HEAD:refs/heads/feat/web-pwa-20261219
```

4. No GitHub, abrir PR dessa branch para main. Revisar a alteração integral com o controle de publicação. Conferir proteções e checks e integrar pela interface apenas mediante aceite de merge. Se a política do repositório exigir outra sequência, suspender a integração até confirmação. Conferir que o workflow em main é o de W7 e que o push validou sem upload ou deploy.
5. Em **Actions → Validate or deploy GitHub Pages → Run workflow**, selecionar `main`, destino `root` e deixar `publish_url` e `expected_sha256` vazios. Repetir para `pages`. Conferir `npm ci`, suíte, build e hash agregado. O [disparo manual](https://docs.github.com/en/actions/how-tos/manage-workflow-runs/manually-run-a-workflow) depende da versão do workflow disponível na branch padrão. Não autorizar publicação de SHA diferente sem investigar, obter o artefato correspondente e repetir QA. O workflow recompila no disparo de publicação. Conferir que main não avançou, revisar o digest novamente e usar aprovação do ambiente, se configurada. A confirmação de URL no workflow não substitui a autorização humana.

## 4. Domínio e continuidade — autorização separada para Pages, DNS e TLS

1. Registrar os valores e TTL existentes, o destino anterior e o procedimento de retorno. Se houver uma origem ativa, manter o serviço durante a propagação e planejar com pelo menos um TTL de antecedência. Uma alteração do domínio em Pages pode redirecionar a URL antiga antes do certificado novo. Para continuidade estrita, garantir uma landing independente previamente validada. Sem essa alternativa, adiar ou obter aceite explícito da janela.
2. Em Settings → Pages do proprietário correto, iniciar a [verificação de titularidade](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/verifying-your-custom-domain-for-github-pages). Usar **exatamente** o nome e o conteúdo TXT fornecidos pelo GitHub, sem copiá-los para logs. Com autorização do titular, criar o TXT, confirmar na interface e mantê-lo. Substituir a variável abaixo somente pelo nome completo fornecido. A consulta conta respostas sem imprimir o desafio.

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
- Se a PWA já atingiu clientes, restaurar W5 `4768ca0` íntegra na mesma origem, mesmo escopo e base, incluindo inventário, worker e módulos. **Não restaurar o workflow W5 nem fazer downgrade para W4.** W4 rejeita partidas parciais W5. Para uma reversão por código, preparar PR de recuperação que preserve o workflow protegido e reverta só o delta de produto da W7. Validar novamente e publicar pelo fluxo manual autorizado. A W5 raiz restaura temporariamente o canonical antigo da política.
- Antes da recuperação, conferir os hashes W5 na [tabela W5](cronograma-web.md). Concluir partidas abertas, fechar as abas e reabrir. Conferir cache ativo, sessão parcial, resultado, preferências e início offline. Não apagar dados nem forçar recarga de partidas. O smoke W7 rejeita deliberadamente a metadata antiga da W5. Para W5, usar o ensaio compatível descrito no cronograma e conferir localmente os artefatos completos. Se necessário, restaurar W7 validada antes de iniciar outra partida.

## 7. Checklist físico posterior definido pelo PO

- Android Chrome e iPhone Safari em HTTPS, registrar sistema, navegador e dispositivo sem identificadores pessoais.
- Instalar pelo fluxo disponível, abrir pelo ícone e conferir catálogo, privacidade e ausência de salas web.
- Preparar os dez jogos, fechar o processo, ativar modo avião e reabrir. Jogar, alternar de app e retomar com os papéis ocultos.
- Conferir atualização entre partidas, retorno compatível, espaço reduzido, remoção do cache, recuperação e persistência de jogadores, idioma, favoritos e ranking.
- Registrar falhas e decidir correção ou retorno conforme o impacto. Até essa execução, comunicar apenas o resultado desktop automatizado.
