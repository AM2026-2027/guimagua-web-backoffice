# Diagramas de sequência

Os fluxos principais do sistema, de ponta a ponta. Como não há servidor (D-14), cada seta para o Firestore ou para o Storage é uma chamada do SDK feita pela própria aplicação, sujeita às regras. Abreviaturas: **BO** Backoffice · **AG** App Guimágua · **AC** App Cliente · **SIM** simulador · **FS** Firestore · **ST** Storage.

## 1. Criar a conta de um técnico ou comercial (D-08, D-16)

```mermaid
sequenceDiagram
    actor Admin
    participant BO
    participant Auth2 as Auth (instância secundária)
    participant FS
    actor Tec as Técnico
    participant AG

    Admin->>BO: Equipa › Novo colaborador (nome, telemóvel, perfil, especialidades)
    BO->>BO: gera o username e uma palavra-passe temporária
    BO->>Auth2: createUserWithEmailAndPassword(username@base, temporária)
    Auth2-->>BO: uid
    BO->>FS: set users/{uid} {role, username, is_active: true, must_change_password: true}
    BO->>Auth2: signOut (a sessão do admin não muda)
    BO-->>Admin: mostra a palavra-passe temporária uma única vez
    Admin-->>Tec: entrega o username e a palavra-passe
    Tec->>AG: entra com o username
    AG->>FS: get users/{uid}
    AG-->>Tec: obriga a escolher uma palavra-passe nova
    AG->>FS: update must_change_password: false
```

## 2. Registo do cliente na App e ligação à ficha (D-08, D-25)

```mermaid
sequenceDiagram
    actor Cli as Cliente
    participant AC
    participant Auth
    participant FS

    Cli->>AC: Criar conta (email, palavra-passe)
    AC->>Auth: createUserWithEmailAndPassword
    AC->>FS: set users/{uid} {role: client}
    AC->>Auth: sendEmailVerification
    Cli->>Auth: abre o link do email
    Cli->>AC: "Já confirmei"
    AC->>Auth: reload → emailVerified
    AC->>FS: clients where user_id == uid
    alt já ligada
        AC-->>Cli: Início
    else sem ligação
        AC->>FS: clients where email == email (minúsculas)
        alt ficha do backoffice sem conta
            AC->>FS: update clients/{id} {user_id: uid}
            AC-->>Cli: Início
        else ficha ligada a outra conta
            AC-->>Cli: "Este email já está associado a outra conta"
        else não existe ficha
            AC-->>Cli: Completar dados (nome, telefone, morada, NIF)
            AC->>FS: transação: settings/counters +1, set clients/{novo} {client_number, user_id}
            AC-->>Cli: Início
        end
    end
```

A ligação só se faz por email confirmado, nunca por telefone (D-25). Se o admin criar depois uma ficha duplicada, o backoffice avisa e pode passar a conta para a ficha certa (`writeBatch` nas duas fichas).

## 3. Marcar uma visita (RF-WEB04)

```mermaid
sequenceDiagram
    actor Admin
    participant BO
    participant FS

    Admin->>BO: Agenda › Nova marcação (cliente, piscina, serviço, colaborador, data e hora)
    BO->>FS: visitas do colaborador no período (já carregadas na vista)
    BO->>BO: bloqueia se houver sobreposição
    BO->>FS: get consumables previstos do serviço
    BO-->>Admin: avisa se o stock projetado não chega (não bloqueia)
    BO->>FS: runTransaction
    Note over BO,FS: set appointments/{id} {status: scheduled, service_name, service_price, tech_name}<br/>update consumables: projected_stock − quantidade (increment)<br/>update tickets/{id} (se veio de um pedido)
    FS-->>BO: ok
    FS-->>BO: onSnapshot atualiza o dia
    FS-->>AG: onSnapshot atualiza a agenda do técnico
```

**Limitação:** a verificação de sobreposição é feita no browser antes da transação; duas marcações gravadas ao mesmo tempo para o mesmo colaborador não são bloqueadas pelo Firestore.

## 4. Intervenção: do check-in ao fecho (RF-TEC01 a RF-TEC03, RNF-TEC02)

```mermaid
sequenceDiagram
    actor Tec as Técnico
    participant AG
    participant FS
    participant ST

    Tec->>AG: Agenda do dia › visita › Check-in
    AG->>AG: só no dia da visita e sem outra em curso
    AG->>FS: update appointments/{id} {status: in_progress, checkin_timestamp}
    Note over AG,FS: sem rede: fica em fila e sincroniza depois
    Tec->>AG: checklist, leituras, notas, produtos
    AG->>FS: get pool_telemetry/{pool}
    AG-->>Tec: avisa se a leitura difere do sensor (D-22)
    Tec->>AG: fotografias Antes/Depois/extra e assinatura (se o cliente estiver presente)
    AG->>AG: comprime (≤ 1,5 MB) e grava o GPS no EXIF
    AG->>ST: put appointments/{id}/photos/*.jpg, signature.png
    AG->>FS: update appointments/{id} photo_paths, signature_path
    Tec->>AG: Concluir
    AG->>AG: ClosureRules (em curso, leituras válidas, Antes/Depois, assinatura se o cliente estiver presente)
    AG->>FS: WriteBatch
    Note over AG,FS: appointments/{id}: completed, readings, checklist, consumables_used (nome, unidade, preço)<br/>pool_readings/{novo}<br/>consumables/{id}: stock −q, projected_stock acerto (increment)<br/>stock_movements/{novo} por produto
    FS-->>BO: relatórios, stock, dashboard
    FS-->>AC: histórico e relatório do cliente
```

## 5. Avaria: do reporte à reparação (D-20)

```mermaid
sequenceDiagram
    actor Cli as Cliente
    participant AC
    participant FS
    actor Admin
    participant BO
    actor Tec as Técnico
    participant AG

    alt reportada pelo cliente
        Cli->>AC: Serviços › Avaria (equipamento, descrição, fotos, urgente)
        AC->>FS: junta ao pedido de avaria aberto da piscina, ou cria um (quote_status: awaiting_diagnosis)
    else reportada no terreno
        Tec->>AG: Reportar anomalia (numa visita em curso)
        AG->>FS: junta ao pedido de avaria aberto da piscina, ou cria um
    end
    FS-->>BO: entra na triagem (SLA 24 h)
    Admin->>BO: marcar visita de diagnóstico
    BO->>FS: transação: appointments (diagnóstico) + tickets {appointment_id, pending → in_analysis}
    Tec->>AG: Diagnóstico: confirma ou não, peças, serviços, mão de obra
    AG->>FS: update tickets quote_items, quote_status (ready / awaiting_supplier_prices / not_confirmed)
    Admin->>BO: preços do fornecedor e previsão de entrega
    Admin->>BO: Enviar orçamento (impressão)
    BO->>FS: quote_status: sent_to_client
    Cli-->>Admin: aceita ou recusa (por telefone ou presencialmente)
    Admin->>BO: regista a decisão e o pagamento antecipado
    Admin->>BO: marca a reparação
    BO->>FS: transação: appointments (reparação) + tickets responded, repair_scheduled
    FS-->>AC: o cliente vê o estado e a resposta
```

## 6. Telemetria em tempo real (D-22)

```mermaid
sequenceDiagram
    participant SIM
    participant FS
    participant BO
    participant AC
    participant AG

    loop a cada 60 min
        SIM->>FS: pools where is_active == true e settings/alert_thresholds
    end
    loop a cada 300 s (alargado se necessário)
        SIM->>SIM: avança o modelo (episódios, picos, avarias do sensor)
        SIM->>FS: batch set pool_telemetry/{pool} {ph, chlorine, temperature, salinity, recent, updated_at}
    end
    FS-->>BO: onSnapshot: cartão "Sensores em tempo real"
    FS-->>AC: onSnapshot: Início (piscina selecionada)
    AG->>FS: get pool_telemetry/{pool} ao introduzir leituras
```

## 7. Vistoria comercial com simulação (D-21)

```mermaid
sequenceDiagram
    actor Com as Comercial
    participant AG
    participant ST
    participant AI as Firebase AI Logic (Gemini)
    participant FS

    Com->>AG: Vistorias › visita › Check-in
    AG->>FS: update status: in_progress, checkin_timestamp
    Com->>AG: tipo de projeto, checklist estrutural, forma, medidas, desejos
    Com->>AG: foto do local
    AG->>ST: put appointments/{id}/survey/site.jpg
    Com->>AG: Gerar simulação
    AG->>AI: foto + descrição da piscina pretendida
    AI-->>AG: imagem gerada
    AG->>ST: put appointments/{id}/survey/simulation.jpg
    AG->>FS: update appointments/{id} photo_paths, survey.simulations_generated (increment)
    Com->>AG: Concluir vistoria
    AG->>FS: update status: completed
    FS-->>BO: a vistoria concluída aparece nos Relatórios, e o detalhe mostra o levantamento, a foto do local e a simulação
```

## 8. Relatório e PDF na App Cliente (D-23, D-24)

```mermaid
sequenceDiagram
    actor Cli as Cliente
    participant AC
    participant FS
    participant ST

    Cli->>AC: Piscinas › Histórico
    AC->>FS: appointments where client_id, pool_id, status == completed order by date desc limit 20
    Cli->>AC: abre um relatório
    AC->>ST: getBytes das fotografias e da assinatura (≤ 2 MB cada)
    AC-->>Cli: leituras, checklist, notas, fotografias, preços com IVA e total
    Cli->>AC: Guardar PDF / Partilhar
    AC->>AC: PdfDocument gera o PDF no telemóvel
    AC-->>Cli: grava onde o cliente escolher (seletor do Android) ou abre a folha de partilha
```
