import type { PostDiagramTranslation } from '@/i18n/types';

export const postDiagramPtBr: PostDiagramTranslation = {
  "tradeoffs": [
    {
      "approach": "Detecção Baseada em IoCs vs Detecção Baseada em TTPs (ATT&CK)",
      "strengths": "IoCs geram bloqueios rápidos; TTPs detectam variantes inéditas mesmo quando o atacante troca IPs e hashes.",
      "weaknesses": "IoCs expiram rápido; regras de TTPs exigem mais contexto e tuning.",
      "bestFor": "IoCs para bloqueio imediato e TTPs no SIEM/EDR/NDR para detecção resiliente."
    },
    {
      "approach": "Red Team Independente vs Exercício Purple Team",
      "strengths": "Red Team mede eficácia real sem viés; Purple Team acelera criação e calibração de detecções.",
      "weaknesses": "Red Team sem retorno não fecha lacunas; Purple Team não testa o fator surpresa.",
      "bestFor": "Purple Team frequente complementado por Red Team periódico."
    }
  ],
  "failureModes": [
    {
      "name": "Logs Sem Sincronização NTP ou Sem Integridade WORM",
      "symptom": "Timestamps divergentes impedem reconstruir a linha do tempo do ataque ou o atacante apaga rastros locais.",
      "mitigation": "Padronizar NTP autenticado em UTC e envio centralizado imutável (NIST SP 800-92)."
    },
    {
      "name": "Erradicação Incompleta de Persistência em Tier 0",
      "symptom": "Backdoor ou ticket Kerberos forjado via KRBTGT permite retorno silencioso do atacante após a recuperação.",
      "mitigation": "Executar threat hunting por persistência no AD e realizar rotação dupla da KRBTGT quando houver comprometimento de Tier 0."
    }
  ],
  "codeExample": {
    "title": "Bundle OASIS STIX 2.1 & Técnica MITRE ATT&CK (Transporte via TAXII 2.1)",
    "summary": "Representação estruturada em JSON (OASIS STIX 2.1, 2021) de um indicador C2 associado à técnica T1071.001, compartilhada segundo governança do NIST SP 800-150 (2016)."
  },
  "quiz": {
    "cti-fgv-1": {
      "question": "Em um banco, um exercício independente de Red Team conseguiu comprometer um servidor interno e acessar dados simulados sem disparar nenhum alerta no SOC. Para corrigir rapidamente essa lacuna de visibilidade e ajustar as regras de detecção em colaboração direta entre ataque e defesa, a liderança deve instituir:",
      "options": [
        "Apenas o bloqueio manual de listas públicas de endereços IP e hashes MD5 no perímetro",
        "Exercícios de Purple Team, unindo Red e Blue Teams em ciclos abertos para testar TTPs e calibrar regras no SIEM/EDR/NDR",
        "A substituição completa dos analistas do CSIRT por coleta passiva sem correlação",
        "A suspensão temporária dos testes ofensivos até a troca anual de ferramentas",
        "A coleta exclusiva de logs locais sem envio centralizado para evitar fadiga de alertas"
      ],
      "explanation": "O Purple Team une Red e Blue Teams em ciclo fechado para validar hipóteses, fechar lacunas de telemetria e calibrar regras de detecção rapidamente."
    },
    "cti-fgv-2": {
      "question": "Um SOC recebe milhares de alertas diários baseados em hashes MD5 e IPs de feeds abertos que expiram em poucas horas, consumindo toda a triagem sem detectar campanhas APT. Aplicando a Pirâmide da Dor e o MITRE ATT&CK, qual estratégia impõe o maior custo de adaptação ao adversário?",
      "options": [
        "Ampliar apenas a frequência de atualização de listas de IPs maliciosos",
        "Bloquear exclusivamente nomes de domínio recém-registrados por 24 horas",
        "Priorizar regras comportamentais orientadas a TTPs no SIEM, EDR e NDR",
        "Desativar a correlação de eventos do Active Directory para reduzir falsos positivos",
        "Restringir a detecção à assinatura estática de executáveis conhecidos em disco"
      ],
      "explanation": "Na Pirâmide da Dor, hashes, IPs e domínios ficam na base (fáceis de trocar), enquanto TTPs ficam no topo e impõem o maior custo de mudança ao atacante."
    },
    "cti-fgv-3": {
      "question": "Em um ambiente financeiro com servidores legados que não suportam a instalação de agentes EDR, o SOC precisa detectar movimentação lateral Leste-Oeste via SMB/WMI e sinais periódicos de beaconing C2 mesmo em tráfego cifrado. Qual solução atende diretamente a essa necessidade?",
      "options": [
        "NDR (Network Detection and Response), analisando tráfego de rede via SPAN/TAP e fingerprints JA3/JA4",
        "Plataforma BAS executada apenas em ambiente isolado de laboratório sem tráfego real",
        "Feeds de CTI estratégicos voltados exclusivamente para relatórios executivos da diretoria",
        "Armazenamento WORM local para arquivos de texto sem análise comportamental",
        "Compartilhamento manual de hashes via TLP:CLEAR após o encerramento anual"
      ],
      "explanation": "O NDR monitora o tráfego Leste-Oeste e Norte-Sul sem exigir agente no endpoint, identificando C2, beaconing, SMB anômalo e perfis JA3/JA4."
    },
    "cti-fgv-4": {
      "question": "Ao atualizar o plano de resposta a incidentes da organização para a Revisão 3 do NIST SP 800-61 (abril de 2025), um auditor verifica corretamente que o documento:",
      "options": [
        "Eliminou qualquer relação com frameworks de governança para manter apenas quatro fases estanques",
        "Proibiu a preservação de memória RAM antes da formatação em casos de ransomware",
        "Substituiu os padrões OASIS STIX 2.1 e TAXII 2.1 por planilhas manuais",
        "Estrutura a gestão de incidentes como Perfil Comunitário integrado às seis funções do NIST CSF 2.0 (Govern a Recover)",
        "Exige que o compartilhamento em ISACs ocorra sem sanitização de PII ou classificação TLP"
      ],
      "explanation": "O NIST SP 800-61 Rev. 3 (2025) é um Perfil Comunitário alinhado às seis funções do NIST CSF 2.0 (2024): Govern, Identify, Protect, Detect, Respond e Recover."
    },
    "cti-fgv-5": {
      "question": "Durante a investigação de uma intrusão envolvendo múltiplos servidores, o CSIRT constata que os relógios das máquinas divergem em até 9 minutos e que registros locais antigos foram sobrescritos pelo atacante. Segundo o NIST SP 800-92, quais controles deveriam ter sido garantidos?",
      "options": [
        "Manutenção dos logs apenas na memória RAM local sem envio à rede",
        "Desativação do registro de eventos de autenticação para economizar disco",
        "Uso exclusivo de fuso horário local sem padronização entre datacenters",
        "Troca de plataformas SIEM por exercícios anuais de Red Team",
        "Sincronização temporal via NTP autenticado em UTC, transmissão protegida por TLS e armazenamento íntegro (WORM)"
      ],
      "explanation": "O NIST SP 800-92 (2006) exige sincronização temporal (NTP/UTC), envio centralizado protegido e garantia de integridade (como mídia WORM ou assinatura)."
    },
    "cti-ceb-1": {
      "question": "[CEBRASPE] O guia NIST SP 800-150 (outubro de 2016) orienta a governança e a sanitização no compartilhamento de CTI, sendo hoje operacionalizado em conjunto com os padrões OASIS STIX 2.1 e TAXII 2.1 (aprovados em 2021) para estruturar e transportar ameaças.",
      "options": [
        "Certo",
        "Errado"
      ],
      "explanation": "CERTO. O NIST SP 800-150 (2016) define diretrizes de compartilhamento, confiança e sanitização, enquanto OASIS STIX 2.1 e TAXII 2.1 (2021) fornecem o formato JSON e o protocolo HTTPS/REST modernos."
    },
    "cti-ceb-2": {
      "question": "[CEBRASPE] Na Pirâmide da Dor de David Bianco, os Indicadores de Comprometimento (IoCs) baseados em hashes de arquivos ocupam o topo da pirâmide por imporem o maior custo de adaptação aos atacantes.",
      "options": [
        "Certo",
        "Errado"
      ],
      "explanation": "ERRADO. Hashes de arquivos ficam na base da pirâmide (triviais de alterar); TTPs ocupam o topo."
    },
    "cti-ceb-3": {
      "question": "[CEBRASPE] Enquanto o SIEM centraliza e correlaciona eventos para gerar alertas, uma plataforma SOAR automatiza playbooks de enriquecimento e contenção, contribuindo para reduzir o MTTR.",
      "options": [
        "Certo",
        "Errado"
      ],
      "explanation": "CERTO. SIEM foca em coleta e correlação; SOAR orquestra respostas automatizadas e reduz o tempo médio de resposta (MTTR)."
    },
    "cti-ceb-4": {
      "question": "[CEBRASPE] Na etapa de contenção de um incidente com suspeita de execução em memória, deve-se formatar imediatamente o disco rígido do servidor antes de coletar memória RAM ou registros de rede.",
      "options": [
        "Certo",
        "Errado"
      ],
      "explanation": "ERRADO. Deve-se isolar o host via VLAN/ACL preservando memória RAM e logs voláteis antes de erradicar e reconstruir."
    },
    "cti-ceb-5": {
      "question": "[CEBRASPE] O referencial MITRE ATT&CK organiza o comportamento adversário em Táticas (o objetivo técnico, como Lateral Movement) e Técnicas ou Subtécnicas (como a ação é executada, como SMB ou WMI).",
      "options": [
        "Certo",
        "Errado"
      ],
      "explanation": "CERTO. Táticas respondem ao 'porquê' e Técnicas/Subtécnicas respondem ao 'como' no ciclo de ataque."
    },
    "cti-ceb-6": {
      "question": "[CEBRASPE] O compartilhamento de CTI previsto no NIST SP 800-150 dispensa a remoção de dados pessoais identificáveis (PII) e a marcação de distribuição como o Traffic Light Protocol (TLP).",
      "options": [
        "Certo",
        "Errado"
      ],
      "explanation": "ERRADO. O NIST SP 800-150 exige sanitização de dados sensíveis/PII e regras claras de controle de distribuição (como TLP) antes do envio a ISACs ou parceiros."
    },
    "cti-ceb-7": {
      "question": "[CEBRASPE] O XDR amplia a visibilidade do EDR isolado ao correlacionar telemetria de endpoints com sinais de rede, identidade, nuvem e correio eletrônico.",
      "options": [
        "Certo",
        "Errado"
      ],
      "explanation": "CERTO. XDR (Extended Detection and Response) unifica detecção e resposta entre múltiplos domínios."
    },
    "cti-ceb-8": {
      "question": "[CEBRASPE] Soluções NDR dependem obrigatoriamente da instalação prévia de agentes no sistema operacional de cada dispositivo monitorado para analisar tráfego Leste-Oeste.",
      "options": [
        "Certo",
        "Errado"
      ],
      "explanation": "ERRADO. O NDR opera a partir de cópias/fluxos de tráfego de rede (SPAN/TAP), sendo justamente indicado para detectar anomalias e C2 inclusive em ativos sem agente EDR."
    },
    "cti-ceb-9": {
      "question": "[CEBRASPE] Plataformas de BAS (Breach and Attack Simulation) executam simulações contínuas de TTPs para verificar se os controles de detecção do SOC continuam gerando alertas após mudanças no ambiente.",
      "options": [
        "Certo",
        "Errado"
      ],
      "explanation": "CERTO. BAS automatiza testes contínuos de eficácia das regras do SIEM, EDR e NDR."
    },
    "cti-ceb-10": {
      "question": "[CEBRASPE] Caso um incidente atinja ativos de Tier 0 no Active Directory com suspeita de comprometimento da conta KRBTGT, basta reiniciar o servidor afetado durante a recuperação, sendo desnecessária a rotação dupla dessa senha.",
      "options": [
        "Certo",
        "Errado"
      ],
      "explanation": "ERRADO. O comprometimento da conta KRBTGT permite forjar tickets TGT do Kerberos; a erradicação exige rotação dupla da senha KRBTGT e remoção de persistências."
    }
  },
  "interviewQuestions": [
    {
      "prompt": "Um alerta no NDR indica tráfego SMB anômalo entre um servidor legado sem EDR e um Controlador de Domínio fora do horário comercial. Como conduzir a resposta segundo o NIST SP 800-61 Rev. 3?",
      "strongAnswerHint": "Correlacionar NDR, SIEM e logs do AD/DNS (NTP/UTC, NIST 800-92) na função Detect; conter via VLAN/ACL e DNS Sinkhole/RPZ preservando RAM e logs na função Respond; erradicar persistência no AD (avaliando rotação dupla de KRBTGT em Tier 0) e reconstruir de imagem limpa (Recover); transformar TTPs em regras ATT&CK validadas por Purple Team/BAS e atualizar KRIs (Govern)."
    }
  ],
  "furtherReadingNotes": [
    "Publicado em abril de 2025; alinha resposta a incidentes às 6 funções do NIST CSF 2.0.",
    "Padrões OASIS aprovados em junho de 2021 para representação JSON e transporte automatizado de CTI.",
    "Taxonomia pública de táticas e técnicas adversárias."
  ],
  "theory": [
    {
      "title": "1. O Problema que Resolve & Equipes (Red, Blue, Purple Team e BAS)",
      "summary": "A Defesa Cibernética moderna combate a assimetria entre atacantes persistentes — que mudam rapidamente IPs e hashes — e defesas puramente reativas, integrando emulação adversária contínua, Inteligência de Ameaças e Resposta a Incidentes.",
      "keyPoints": [
        "APT (Advanced Persistent Threat — Ameaça Persistente Avançada): é um adversário sofisticado, financiado e persistente que mantém acesso furtivo prolongado a alvos estratégicos. Para que serve o conceito: orientar o SOC a não procurar apenas vírus isolados, mas campanhas de longo prazo; exemplo: um grupo que compromete um banco via phishing, escala privilégios no Active Directory (AD) e exfiltra dados lentamente por meses.",
        "Red Team (Equipe Vermelha — simulação ofensiva): grupo que emula um adversário real de forma sigilosa para testar pessoas, processos e tecnologia. Para que serve: medir a capacidade real de detecção e resposta sob condições próximas a um ataque real; exemplo: tentar acessar um servidor de pagamentos sem avisar o turno do SOC.",
        "Blue Team (Equipe Azul — defesa operacional): equipe responsável pela prevenção, monitoramento 24x7 no SOC, detecção e contenção de incidentes. Para que serve: reduzir o MTTD (Mean Time to Detect — Tempo Médio para Detectar, que mede quanto tempo um atacante fica oculto) e o MTTR (Mean Time to Respond — Tempo Médio para Responder, que mede o tempo até conter e recuperar); exemplo: analista do SOC que bloqueia uma sessão maliciosa em 15 minutos.",
        "Purple Team (Equipe Roxa — colaboração ataque-defesa): abordagem colaborativa em ciclo fechado que une Red e Blue Teams em tempo real. Para que serve: validar hipóteses, fechar lacunas de telemetria e calibrar regras de detecção rapidamente; exemplo: o operador ofensivo executa uma técnica do MITRE ATT&CK enquanto o analista ajusta a regra do SIEM até o alerta disparar.",
        "BAS (Breach and Attack Simulation — Simulação de Violação e Ataque): plataforma automatizada que executa cenários seguros de ataque continuamente. Para que serve: verificar se alertas de SIEM, EDR e NDR continuam funcionando após atualizações de rede ou regras; exemplo: agendar execução diária de testes de movimento lateral para detectar regressões de coleta de logs."
      ]
    },
    {
      "title": "2. Vocabulário Essencial: CTI, IoCs, TTPs, Rede (NDR/C2) & Compartilhamento",
      "summary": "Antes de operar o ciclo de resposta, é indispensável dominar o vocabulário de inteligência de ameaças, telemetria de rede Leste-Oeste e protocolos de troca segura.",
      "keyPoints": [
        "CTI (Cyber Threat Intelligence — Inteligência de Ameaças Cibernéticas): processo que coleta, analisa e transforma dados brutos sobre ameaças em inteligência acionável. Divide-se em quatro níveis: Estratégica (tendências e risco para diretoria), Operacional (infraestrutura e campanhas ativas), Tática (como o atacante opera — TTPs para arquitetos e SOC) e Técnica (artefatos para bloqueio imediato); exemplo: relatório explicando que um grupo financeiro usa PowerShell em memória.",
        "IoC (Indicator of Compromise — Indicador de Comprometimento): evidência forense pontual e estática de que um ativo foi violado. Para que serve: bloqueio rápido em firewall, proxy ou EDR; exemplo: hash MD5 de um executável malicioso, endereço IP externo ou domínio recém-registrado.",
        "TTP (Tactics, Techniques, and Procedures — Táticas, Técnicas e Procedimentos): descrição do padrão de comportamento do adversário. Para que serve: criar detecções resilientes que continuam valendo mesmo quando o atacante troca de IP ou recompila o malware; exemplo: despejar credenciais da memória do processo LSASS usando ferramentas nativas do Windows.",
        "C2 (Command and Control — Comando e Controle) e Beaconing (sinalização periódica): C2 é o canal remoto pelo qual o atacante envia ordens às máquinas comprometidas; Beaconing é o padrão de conexões periódicas enviadas pelo malware ao servidor C2 para buscar instruções. Para que serve conhecer: detectar infecções silenciosas pela regularidade do tráfego; exemplo: um servidor interno consultando um domínio externo a cada 60 segundos via HTTPS.",
        "Tráfego Norte-Sul vs Leste-Oeste e NDR (Network Detection and Response — Detecção e Resposta em Rede): Norte-Sul é o tráfego que entra ou sai do perímetro (Internet ↔ datacenter); Leste-Oeste é o tráfego interno entre servidores e estações. NDR é uma solução que analisa pacotes ou fluxos de rede (via porta espelhada SPAN ou TAP óptico) usando análise comportamental para detectar C2, beaconing e movimento lateral mesmo em equipamentos legados ou IoT que não suportam agente EDR; exemplo: detectar varredura interna em portas administrativas.",
        "JA3 e JA4 (impressões digitais de handshake TLS): identificadores calculados a partir dos parâmetros do ClientHello/ServerHello na negociação TLS (sem descriptografar o conteúdo). Para que serve: reconhecer ferramentas maliciosas ou clientes de C2 pelo perfil criptográfico mesmo em tráfego cifrado; exemplo: identificar tráfego HTTPS gerado por um implante Cobalt Strike.",
        "SMB (Server Message Block — bloco de mensagens de servidor) e WMI (Windows Management Instrumentation — instrumentação de gerenciamento do Windows): protocolos administrativos nativos do Windows para compartilhamento de arquivos/serviços e execução remota de comandos. Para que serve conhecer na defesa: são os vetores mais comuns de movimento lateral Leste-Oeste em redes corporativas; exemplo: usar credenciais roubadas para abrir sessão SMB/WMI em outro servidor.",
        "CSIRT (Computer Security Incident Response Team — Equipe de Resposta a Incidentes de Segurança Computacional): equipe especializada responsável por investigar, conter, erradicar e recuperar incidentes confirmados (escalados pelo SOC). Exemplo: time que isola um servidor comprometido, coleta memória RAM e coordena a reconstrução.",
        "ISAC (Information Sharing and Analysis Center — Centro de Análise e Compartilhamento de Informações), MISP (Malware Information Sharing Platform — Plataforma de Compartilhamento de Informações de Malware) e TLP (Traffic Light Protocol — Protocolo Semáforo): ISACs são redes setoriais confiáveis (como o FS-ISAC financeiro); MISP é a plataforma open-source usada para catalogar e trocar feeds; TLP (RED, AMBER+STRICT, AMBER, GREEN, CLEAR) define quem pode receber uma informação após remoção de PII (Personally Identifiable Information — Dados Pessoais Identificáveis). Exemplo: compartilhar um domínio de C2 marcado como TLP:AMBER apenas entre bancos membros do ISAC.",
        "DNS Sinkhole e RPZ (Response Policy Zone — Zona de Política de Resposta) + ACL/VLAN: DNS Sinkhole é a técnica que redireciona consultas a domínios maliciosos para um servidor controlado (usando regras RPZ no resolvedor DNS), quebrando canais de C2 e revelando máquinas infectadas. Na contenção de rede, ACLs (Access Control Lists — Listas de Controle de Acesso) e VLANs (Virtual Local Area Networks — Redes Locais Virtuais) isolam o host afetado do restante do ambiente.",
        "WORM (Write Once Read Many — Escreve uma vez, lê muitas), NTP (Network Time Protocol — Protocolo de Tempo em Rede) e UTC (Coordinated Universal Time — Tempo Universal Coordenado): WORM é o armazenamento imutável que impede alteração ou exclusão de logs; NTP sincronizado em UTC alinha os relógios de todos os servidores para reconstruir a linha do tempo exata de um ataque.",
        "Tier 0 e KRBTGT (Active Directory): Tier 0 designa os ativos críticos que controlam toda a identidade da organização (como Controladores de Domínio); KRBTGT é a conta de serviço cujo segredo assina todos os tickets TGT do Kerberos. Se comprometida, exige rotação dupla da senha para invalidar tickets forjados.",
        "KRI (Key Risk Indicator — Indicador-Chave de Risco): métrica quantitativa usada para alertar a governança quando a exposição a risco se aproxima do limite tolerado (ex.: percentual de servidores críticos sem envio de logs ao SIEM)."
      ]
    },
    {
      "title": "3. Modelos & Componentes: Pirâmide da Dor, MITRE ATT&CK, Stack SOC & Logs",
      "summary": "Como transformar eventos dispersos em detecção resiliente ligando a Pirâmide da Dor à matriz MITRE ATT&CK e à arquitetura de telemetria.",
      "keyPoints": [
        "Pirâmide da Dor (David Bianco): ordena indicadores pelo custo de adaptação imposto ao atacante. Base (trivial mudar): (1) Hashes de arquivos (MD5/SHA-256), (2) Endereços IP, (3) Domínios. Meio: (4) Artefatos de Rede/Host, (5) Ferramentas. Topo (mais caro mudar): (6) TTPs.",
        "MITRE ATT&CK (Adversarial Tactics, Techniques, and Common Knowledge): matriz pública de comportamento adversário dividida em Táticas (o 'porquê' do atacante: Initial Access, Execution, Persistence, Privilege Escalation, Defense Evasion, Credential Access, Discovery, Lateral Movement, Collection, Command and Control, Exfiltration, Impact) e Técnicas/Subtécnicas (o 'como', ex.: T1021.002 SMB, T1047 WMI, T1071.001 Web C2).",
        "Stack de Detecção Integrada: SIEM correlaciona logs; SOAR automatiza triagem e contenção; EDR dá visibilidade profunda no endpoint; NDR cobre tráfego Leste-Oeste e ativos sem agente; XDR unifica telemetria entre endpoint, rede, identidade, nuvem e e-mail."
      ]
    },
    {
      "title": "4. Fluxo Operacional de Resposta a Incidentes (NIST SP 800-61 Rev. 3)",
      "summary": "Passo a passo do tratamento de incidentes integrado às 6 funções do NIST CSF 2.0 (Govern, Identify, Protect, Detect, Respond, Recover).",
      "keyPoints": [
        "1) Governança & Preparação (Govern / Identify / Protect — GV, ID, PR): definir papéis do CSIRT, inventário de ativos Tier 0, playbooks, acesso a ferramentas forenses e envio contínuo de logs.",
        "2) Detecção & Análise (Detect — DE): correlacionar alertas do NDR/EDR/SIEM com logs do AD/DNS, enriquecer com CTI, classificar severidade e declarar o incidente.",
        "3) Contenção com Preservação de Evidências (Respond — RS): conter em curto prazo (isolar VLAN/ACL, revogar sessões/tokens) ANTES de desligar ou formatar, preservando memória RAM, capturas de rede e logs voláteis.",
        "4) Erradicação & Recuperação (Respond / Recover — RS, RC): caçar persistência (contas ocultas, tarefas agendadas, KRBTGT em caso de acesso a Tier 0), corrigir a causa raiz e reconstruir hosts a partir de imagens limpas com monitoramento reforçado.",
        "5) Pós-Incidente & Melhoria Contínua (Govern — GV): registrar lições aprendidas, converter os TTPs observados em novas regras ATT&CK, validar via Purple Team/BAS e atualizar KRIs."
      ]
    },
    {
      "title": "5. Base Normativa & Fontes Primárias (Datas e Versões Verificadas)",
      "summary": "Distinção rigorosa entre guias metodológicos do NIST e padrões técnicos mantidos pela OASIS.",
      "keyPoints": [
        "NIST SP 800-150 (publicado em outubro de 2016 — Guide to Cyber Threat Information Sharing): guia metodológico do NIST sobre governança, confiança entre pares (ISACs), sanitização de PII e uso de formatos estruturados para troca de CTI. Na época da publicação (2016), referenciava as versões iniciais de STIX/TAXII (1.x); hoje, a implementação técnica em mercado utiliza os padrões OASIS STIX 2.1 e TAXII 2.1.",
        "OASIS STIX 2.1 e TAXII 2.1 (aprovados como OASIS Standards em 10 de junho de 2021): STIX 2.1 (Structured Threat Information Expression) é a linguagem padronizada em JSON para descrever indicadores, campanhas, malware e TTPs; TAXII 2.1 (Trusted Automated Exchange of Indicator Information) é o protocolo de transporte automatizado sobre HTTPS/REST.",
        "NIST CSF 2.0 (publicado em 26 de fevereiro de 2024) e NIST SP 800-61 Rev. 3 (publicado em 3 de abril de 2025): a Revisão 3 substitui o modelo isolado de 4 fases da Rev. 2 (2012) e estrutura a resposta a incidentes como Perfil Comunitário das 6 funções do CSF 2.0 (Govern, Identify, Protect, Detect, Respond, Recover).",
        "NIST SP 800-92 (publicado em setembro de 2006; rascunho da Rev. 1 em outubro de 2023): define requisitos de gestão segura de logs — geração, transmissão cifrada (TLS), sincronização temporal (NTP/UTC), controle de acesso e integridade (assinatura / WORM)."
      ]
    },
    {
      "title": "6. Limitações, Falhas Comuns & Pegadinhas de Banca",
      "summary": "Armadilhas operacionais no SOC e inversões clássicas cobradas por FGV e Cebraspe.",
      "keyPoints": [
        "Fadiga de Alertas (Alert Fatigue): regras genéricas sem contexto de ativo geram milhares de falsos positivos; contramedida é tuning contínuo via Purple Team e detecção baseada em TTPs.",
        "Cegueira Leste-Oeste e Cifrada: depender só de firewall de borda deixa o movimento lateral invisível; contramedida é NDR + DNS/RPZ + fingerprints JA3/JA4 + EDR.",
        "Logs Dessincronizados ou Alterados: sem NTP/UTC e guarda WORM (NIST SP 800-92), a reconstrução forense falha e o atacante apaga rastros locais."
      ],
      "cebraspeTraps": [
        "PEGADINHA 1 (Pirâmide da Dor): 'Bloquear listas de hashes MD5 e IPs impõe maior custo ao atacante do que detectar TTPs.' -> ERRADO! Hashes e IPs ficam na base (triviais de alterar); TTPs ficam no topo.",
        "PEGADINHA 2 (NIST SP 800-61 Rev. 3): 'A Revisão 3 eliminou a ligação com o CSF e manteve apenas 4 fases estanques.' -> ERRADO! A Rev. 3 (2025) é um Perfil Comunitário integrado às 6 funções do NIST CSF 2.0 (2024).",
        "PEGADINHA 3 (Preservação): 'Na contenção, deve-se formatar o disco imediatamente antes de coletar RAM e logs.' -> ERRADO! Formatar destrói evidências voláteis e impede descobrir o vetor de entrada e persistências.",
        "PEGADINHA 4 (NIST SP 800-150 vs STIX/TAXII 2.1): 'O NIST SP 800-150 (2016) criou e publicou a especificação STIX 2.1 em JSON.' -> ERRADO! O NIST SP 800-150 (2016) é um guia de compartilhamento do NIST; STIX 2.1 e TAXII 2.1 são padrões da OASIS aprovados em 2021."
      ]
    }
  ]
};
