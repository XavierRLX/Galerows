# W2 • Ensaio isolado de QR e WebRTC

**Decisão atual — LAN inconclusiva. Partidas bloqueadas.** A prova só envia pulsos numerados e confirmações entre duas páginas de laboratório. Não importa código do Galerows nem oferece salas. Um pulso pode atravessar redes roteadas, inclusive uma VPN. Não use em redes ou com pessoas sem autorização.

## Reproduzir no Mac

Usar a pasta web já preparada com as dependências do projeto. Validação feita com Node 24.15.0. A partir da raiz do worktree web, executar

```sh
cd experiments/qr-webrtc
../../node_modules/.bin/tsc -p .
../../node_modules/.bin/eslint *.ts *.mjs
node build.mjs
node --test --test-reporter=spec checks.mjs
node smoke.mjs
node audit.mjs
node server.mjs
```

- O build usa Vite sem configuração, arquivos de ambiente ou diretório público do app. A saída fica em `site.local/`. O servidor só aceita GET da página e dos bundles JS/CSS compilados, com `no-store`. Ele não recebe sinalização.
- O smoke usa Chrome headless em perfil temporário, duas páginas na mesma máquina e servidor HTTP de loopback em porta efêmera. Para outro caminho do Chrome, informar `CHROME`. A primeira rodada transfere partes em memória pelo campo manual. A segunda inverte os papéis e usa um fluxo de vídeo sintético dos QR reais com o leitor jsQR. O teste simula a câmera negada e a ausência de estatísticas. Não há câmera física neste teste.
- A auditoria compila a aplicação principal nas duas bases em memória, com `write: false` e sem cópia de arquivos públicos. Verifica os módulos emitidos e marcadores da prova. Conferir também `git diff c86baab -- src public index.html vite.config.ts package.json package-lock.json .github` na raiz.
- O último comando atende apenas [loopback local](http://127.0.0.1:4292/), se as variáveis W2 estiverem ausentes. Abra duas abas. Para encerrar o servidor, use Ctrl+C no terminal dele. O endereço de loopback no telefone aponta para o próprio telefone.

## Parear

1. Verifique os relógios e mantenha as páginas em primeiro plano. A toca em **Criar oferta**. B escolhe **Receber oferta** e **Ler pela câmera**. Só aproxime aparelhos de confiança.
2. A mostra cada QR até o contador de B avançar. Use **Próxima** e **Anterior**. B gera a resposta após a última parte. Agora B exibe as partes e A usa **Ler pela câmera** abaixo da oferta.
3. Se a câmera falhar, expanda **Código manual desta parte** e insira o conteúdo integral em **Usar parte** no outro lado, uma parte por vez. Evite prancheta sincronizada, mensagens e capturas. O código é longo porque carrega a descrição completa. Não há serviço para resolver um código curto.
4. Com o canal aberto, cada lado envia um pulso e confere as contagens e o tempo de ida e volta. A indicação de LAN permanece inconclusiva. Anote só métricas agregadas. Toque em **Reiniciar** nos dois lados para repetir. A reconexão é um novo pareamento com outra oferta, sem retomada automática.
5. Em caso de falha, confira expiração, câmera, compatibilidade, restrições de rede e ordem dos papéis. Uma troca de interface pode exigir recarregar a página. Reinicie sem reutilizar os códigos.

## Limites, dados e diagnóstico

- `peer.ts` aguarda ICE completo por até 12 s após definir a descrição local. `main.ts` usa `iceServers: []` e DataChannel ordenado. Não há STUN/TURN externo nem trickle ICE. O próprio ICE efetua verificações de conectividade entre pares. A imagem e o texto de pareamento contêm dados sensíveis de rede e credenciais transitórias. O código não persiste nem registra esses dados. A câmera alimenta um canvas em memória. Limpeza ao concluir a troca, reiniciar ou sair da página.
- `qr.ts` limita SDP a 10.000 bytes, uma mídia de dados e até 32 candidatos host. Cada parte carrega até 620 caracteres Base64, com limite de 780 caracteres incluindo cabeçalho e máximo de 24 partes. Validade de 180 s desde a emissão da oferta, compartilhada com a resposta. Relógios divergentes podem causar rejeição. A recebe até 25 s para conectar após a resposta, dentro da validade. O protocolo verifica versão, papel, identificador aleatório, vencimento, índice, total, formato e SHA-256 do conjunto. Repetições iguais são idempotentes durante a montagem. Partes conflitantes ou corrompidas encerram a tentativa. O resumo detecta inconsistência, sem autenticar a pessoa. Uma oferta ainda válida pode ser relida por um receptor novo.
- Só são aceitos `ping` e `pong` numerados de 1 a 9999 em sequência, com uma confirmação pendente por emissor e limite de 6 s verificado a cada segundo. Sem texto livre, dados de jogo, lobby ou jogador.
- A leitura de [selectedCandidatePairId](https://www.w3.org/TR/webrtc-stats/#dom-rtctransportstats-selectedcandidatepairid) parte do transporte e exige um par bem-sucedido host/host. Há nova consulta antes de enviar, ao receber e a cada segundo. Falta de evidência do par, troca do identificador, estado desconectado, falha ou evento offline encerram o canal. A verificação é amostral. Suspensão pode atrasá-la e mudanças de interface podem não alterar o identificador.
- O navegador pode ocultar endereços, usar mDNS ou escolher uma interface virtual. A prova não classifica IPs como garantia de proximidade, não infere a LAN de host/host e não impede que o próprio ICE alcance outra rede. Mesmo com par visível, só há pulsos de laboratório. Sem prova independente do caminho, manter o multiplayer web desativado.

## Preparar o ensaio físico futuro

A [câmera exige contexto seguro](https://developer.mozilla.org/en-US/docs/Web/API/MediaDevices/getUserMedia). Usar somente infraestrutura de laboratório já disponível e autorizada. O computador precisa ter uma interface privada na rede de teste, um nome já resolvido localmente mesmo sem internet e certificado HTTPS válido para esse nome, com cadeia completa já confiável em ambos os aparelhos. Também serve um endereço já coberto pelo certificado. Não instalar raízes, ignorar avisos, alterar DNS, criar túnel nem expor o servidor publicamente. Sem essa preparação, registrar impedimento e adiar o teste físico.

No laboratório, com as variáveis abaixo previamente definidas, execute

```sh
W2_BIND="$INTERFACE_PRIVADA" W2_CERT="$CAMINHO_CADEIA_PEM" W2_KEY="$CAMINHO_CHAVE_PEM" node server.mjs
```

Usar caminhos locais para arquivos PEM protegidos fora do repositório. Não colocar material de chave na linha de comando. O servidor se liga ao IPv4 privado específico na porta 4292. Usar uma rede isolada sem redirecionamento público. Nos dois aparelhos, abrir `https://NOME_JA_CONFIAVEL:4292/`, confirmar ausência de avisos e carregamento completo. Desativar dados móveis e desconectar a WAN do roteador de teste mantendo o Wi-Fi antes de criar a oferta. Se a rede mudar, preparar a página previamente em ambos os lados e iniciar nova tentativa após a transição. O servidor só entrega arquivos.

| Ensaio físico pendente | Observação e decisão |
| --- | --- |
| Chrome Android anfitrião e Safari iPhone convidado, depois inverter | Parear, enviar nos dois sentidos, medir partes e tempos, encerrar e parear novamente |
| Câmera permitida, negada e nova tentativa | Conferir leitura real de todos os QR e alternativa manual, sem gravar imagens |
| Wi-Fi sem WAN, dados móveis desligados | Confirmar que a troca independe da internet e registrar se a rede impediu resolução mDNS |
| Isolamento de clientes, redes distintas com internet, VPN | Registrar se o teste atravessou as barreiras. Qualquer travessia impede aceite de restrição LAN. Uma falha isolada também não comprova restrição |
| Troca de Wi-Fi, troca para dados móveis em ensaio negativo separado, bloqueio de tela e suspensão | Registrar perda ou continuidade, tempo de detecção e novo pareamento. Se o caminho for incerto, encerrar o teste e manter salas bloqueadas |

Registrar modelo, sistema, navegador, papel, cenário, resultado, duração, quantidade de partes, bytes, protocolo, tipos de candidato e pulsos confirmados. Não registrar SDP, endereços, QR, identificadores da conexão, vídeos, tokens ou credenciais. Não usar esta página como evidência de suporte a PWA instalada ou partidas reais.
