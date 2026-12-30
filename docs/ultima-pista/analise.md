# Última Pista | O que vale perguntar?

O melhor teste de uma carta é ler a frente em voz alta e ouvir as três primeiras perguntas. Se todo mundo já sabe a resposta ou só consegue perguntar “foi um acidente?”, a frente precisa de outra pista. Uma boa virada faz o grupo reinterpretar algo que já ouviu.

## Diagnóstico do baralho v3 em português

Nas 15 cartas há uma morte. Em 1, 5 e 14, uma atividade continua depois dela. Em 2, 9, 13 e 15, algo cai ou se desloca e mata alguém. O cenário muda mais que o raciocínio. Há ainda dois problemas diferentes de dificuldade. Na 1 basta pensar em gravação para explicar a frase, mas nem lendo o verso dá para saber quando começou o álibi exigido. Na 8 seria preciso adivinhar uma série de falhas independentes. Quanto mais fatos arbitrários, mais o mediador precisa conduzir a resposta.

| Caso | Decisão editorial proposta |
|---|---|
| 1 · Rádio | Reescrever. Um ouvinte reconhece no programa de hoje um erro que ele mesmo cometeu ontem. Fazer a repetição explicar a falsa hora da morte. Eliminar o álibi sem base. |
| 2 · Teleférico | Manter o núcleo. Dar uma pista sobre a bagagem ou o espaço vazio acima do banco. A mentira do sócio é dispensável. |
| 3 · Estufa | Substituir. Sensor, cortinas, maçaneta e resfriamento imediato exigem explicações demais. |
| 4 · Baleia | Reescrever. Se nenhum osso caiu, por que alguém acreditaria na montagem? Dar à localização do corpo uma finalidade convincente. |
| 5 · Cinema | Substituir. A projeção automática resolve a frente e deixa a causa da morte solta. |
| 6 · Foto | Refazer a cronologia. Reflexo ainda exige presença. Escolher entre hora incorreta e identidade aparente, explicando onde cada pessoa estava. |
| 7 · Depósito | Manter o contraste seco/molhado. Incluir um vestígio que ligue o depósito ao tanque e permita inferir a remoção. |
| 8 · Observatório | Substituir. Pegadas solitárias combinam com morrer sozinho no frio. Falta uma contradição inicial. |
| 9 · Vagão | Manter a rotação. Trocar a morte por uma consequência que prove a mudança de orientação, como a vista pela janela. |
| 10 · Xícaras | Reescrever em torno do adereço. Batom não determina gênero. Uma marca idêntica em várias sessões dá uma pista melhor. |
| 11 · Aquário | Manter a confusão de identidade. Fazer as testemunhas concordarem sobre a roupa e discordarem sobre outro detalhe observável. |
| 12 · Arquivo | Substituir. A tampa metálica que volta à forma após vinte minutos é difícil de prever e sustentar. |
| 13 · Duas vozes | Preservar o ator. Fazer a voz explicar também o desfecho. A jardineira é um segundo mistério sem ligação. |
| 14 · Chef | Trocar o foco. A folha de horários explica o serviço, mas não permite deduzir a alergia. Escolher um só conflito. |
| 15 · Vigia | Substituir. Uma placa cair sem invasão é perfeitamente comum. |

## Exemplo de referência para testar à mesa

**A última fileira**\
“Na estreia, Lia passou a peça inteira de costas para o palco. Quando o público se levantou para aplaudir, ela finalmente pôde assistir ao espetáculo.”

**Verso**\
Lia era a única pessoa operando a câmera que filmava a plateia para um documentário. Durante a peça, precisava acompanhar as reações ao vivo. Nos aplausos, encerrou a gravação e virou a cadeira. O elenco apresentou de novo a cena de abertura como bis. Foi a primeira vez que Lia viu os atores naquela noite.

**Revisão da frente antes de publicar**\
“Na estreia, Lia ficou de costas para o palco a peça inteira. Só depois dos aplausos viu a cena de abertura, ao vivo, sem sair da cadeira.” A versão revisada elimina a ambiguidade entre uma cena e o espetáculo inteiro e dá uma segunda pista.

**Critérios de acerto**\
Ela trabalhava observando a plateia. Os atores repetiram a abertura depois da peça. Aceitar quem explicar os dois fatos sem adivinhar o documentário.

**Perguntas de teste**\
“Ela estava trabalhando?” Sim. “Ela viu uma gravação?” Não. “A peça recomeçou inteira?” Não. “O gênero da peça importa?” Irrelevante. “Ela olhava o público?” Sim. “Repetiram uma parte?” Sim.

Uma resposta alternativa, como uma fiscal acompanhando a plateia e vendo o bis, também satisfaz os critérios. Se só a profissão exata separar acerto e erro, a régua está errada.

## Fluxo observado e recomendação

O Top 10 separa configuração, rodada, gabarito e resumo. No Última Pista, a tela inicial já ensina regras e gerencia progresso. O baralho permite escolher, deslizar e embaralhar. Ao escolher, UltimaPistaPlayScreen.tsx passa direto de browsing para mediator-reading. O verso tem rolagem vertical e permite alternar o estado de resolução. O tipo prevê privacy-gate e as traduções já incluem playing e reveal, mas a tela não usa essas etapas. O teste inclusive exige abertura direta.

Aproveitar do Top 10 a clareza de quem pode ver o quê e quando a rodada termina. Aqui uma pessoa segura o telefone e o restante conversa. A configuração pode caber na própria entrada. O gesto mais importante é esconder a solução em um toque e voltar à frase. A recompensa é ouvir a história completa e perceber o que o grupo acertou.

**Ordem sugerida** — produzir primeiro o baralho e depois testar a interface com os textos reais mais longos. Os prompts também funcionam separadamente. Se executados em paralelo, deixar o teste de fluxo com o chat de interface e integrar as mudanças antes da verificação final.

**Validação com pessoas** — testar cinco casos de mecanismos diferentes com dois grupos que não conheçam as soluções. Registrar a primeira pergunta útil, o ponto de travamento, respostas alternativas válidas e o que o mediador precisou inventar. Revisar se ambos travarem no mesmo salto ou se a explicação provocar “como eu ia saber?”. Este levantamento é uma leitura do código e do conteúdo, sem teste com jogadores.
