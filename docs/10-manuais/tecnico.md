# Manual do técnico (App Guimágua)

A App Guimágua mostra as visitas do dia e guia cada intervenção, do check-in ao fecho. O detalhe das regras está em [`../06-app-guimagua/`](../06-app-guimagua/README.md).

## Primeiro acesso

1. O escritório dá-lhe o **nome de utilizador** (ex.: `joao.silva`) e uma **palavra-passe temporária**.
2. Abrir a app, escrever os dois e carregar em "Entrar".
3. A app pede uma **nova palavra-passe** (pelo menos uma letra e um número), duas vezes. A partir daí, entra com ela.
4. Esqueceu-se da palavra-passe? Peça ao escritório para a repor: recebe um link no email da conta.

## Serviços do dia

- Mostra o dia, a percentagem concluída e o roteiro das visitas por ordem de hora.
- As setas mudam de dia.
- Em cada visita: o cliente, a morada, o serviço e o volume da piscina, **"Abrir no Waze / Maps"** e **"Telefonar"**.
- Sem rede, a app mostra o que já tinha guardado.

## Fazer uma intervenção

| Passo | O que fazer | Atenção |
|---|---|---|
| 1. **Check-in** | Ao chegar, "Fazer check-in" | Só no dia da visita e sem outra visita em curso |
| 2. **Checklist** | Marcar cada tarefa feita | Não é obrigatória para concluir |
| 3. **Leituras da água** | pH, cloro e temperatura (obrigatórias); salinidade nas piscinas de sal | Valores fora do intervalo válido são recusados. Se a leitura não bater com o sensor, a app avisa: confirme a medição; se estiver certa, o sensor pode estar avariado |
| 4. **Notas** | Observações para o relatório (até 500 caracteres) | Guardam-se sozinhas |
| 5. **Produtos aplicados** | "Registar produtos": pesquisar, ou "Adicionar rápido" dos previstos; acertar as quantidades | O stock só é abatido ao concluir |
| 6. **Fotografias** | "Antes" e "Depois" (obrigatórias); até 4 extra (casa das máquinas, filtros…) | Precisam de rede para enviar; com a localização ligada, levam o GPS |
| 7. **Anomalias** | "Reportar anomalia" se encontrar um equipamento avariado: equipamento, descrição, urgência, até 3 fotografias | O escritório marca uma visita de diagnóstico |
| 8. **Assinatura** | O cliente assina no ecrã e "Confirmar assinatura" | Sem o cliente no local, desligar "Cliente presente no local" |
| 9. **Concluir** | "Concluir intervenção", ver o resumo e "Concluir" | Se faltar alguma coisa, a app diz o quê |

Pode sair da visita e voltar: o que já registou fica guardado.

## Visita de diagnóstico de uma avaria

Quando a visita foi marcada a partir de um pedido de avaria, aparece a secção **"Diagnóstico da avaria"** depois do check-in:

1. "A avaria confirma-se?": "Sim, confirma-se" ou "Não se confirma".
2. Escrever o diagnóstico: o que verificou e a causa.
3. Se se confirma, fazer o **orçamento para o cliente**: "Peça do inventário", "Serviço tabelado", "Mão de obra" (descrição e valor) e "Artigo sem preço" (o escritório pede o preço ao fornecedor).
4. A visita só se conclui com o diagnóstico registado.

## Sem rede

O check-in, a checklist, as leituras, as notas, os produtos, as anomalias, o diagnóstico e o fecho funcionam sem rede e sincronizam sozinhos quando a ligação volta. As **fotografias e a assinatura** precisam de rede: se falharem, carregar em "Tentar de novo" quando houver ligação.

## Mensagens frequentes

| Mensagem | O que significa |
|---|---|
| "O check-in só pode ser feito no dia da visita." | A visita está marcada para outro dia |
| "Já tem uma intervenção em curso. Termine-a antes de iniciar outra." | Há outra visita em curso |
| "Esta visita foi cancelada no backoffice." | O escritório cancelou a visita |
| "Só há … em armazém. Peça ao backoffice para acertar o stock." | A quantidade registada é maior do que o stock |
| "O servidor recusou a conclusão. A visita voltou a ficar em curso." | A visita foi alterada no escritório; contacte-o |
