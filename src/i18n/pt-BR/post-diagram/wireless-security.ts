import type { PostDiagramTranslation } from '@/i18n/types';

export const postDiagramPtBr: PostDiagramTranslation = {
  "tradeoffs": [
    {
      "approach": "WPA2-PSK / WPA3-SAE (Pessoal) vs Enterprise (802.1X)",
      "strengths": "Modo pessoal (PSK/SAE) é simples de configurar sem servidor RADIUS; Enterprise dá credencial única por usuário/dispositivo e revogação imediata.",
      "weaknesses": "No PSK, se um colaborador sai da empresa, é preciso trocar a senha de todos os dispositivos; WPA2-PSK ainda sofre ataque de dicionário offline.",
      "bestFor": "WPA3-SAE para redes domésticas e pequenas; WPA2/WPA3-Enterprise (802.1X + EAP-TLS) para ambientes corporativos."
    },
    {
      "approach": "EAP-TLS vs PEAP / EAP-TTLS",
      "strengths": "EAP-TLS autentica cliente e servidor com certificados X.509 sem trafegar senhas; PEAP/TTLS exigem certificado apenas no servidor RADIUS.",
      "weaknesses": "EAP-TLS requer infraestrutura PKI/MDM para emitir e distribuir certificados nos dispositivos; PEAP com senha fraca pode ser atacado se o cliente não validar o certificado do RADIUS.",
      "bestFor": "EAP-TLS para dispositivos gerenciados (MDM); PEAP/TTLS em transição ou BYOD com validação estrita do servidor."
    },
    {
      "approach": "Autenticação Estática vs Baseada em Contexto",
      "strengths": "Autenticação contextual avalia postura do dispositivo, localização, horário e risco em tempo real, aplicando VLAN dinâmica ou quarentena.",
      "weaknesses": "Exige integração entre AP/NAC, MDM e EDR; políticas rígidas mal calibradas podem bloquear usuários legítimos em viagem.",
      "bestFor": "Ambientes Zero Trust com BYOD ou acesso a dados sensíveis."
    }
  ],
  "failureModes": [
    {
      "name": "Cliente PEAP Sem Validação do Certificado do Servidor RADIUS (Evil Twin)",
      "symptom": "Atacante sobe um AP falso com mesmo SSID; o celular aceita o certificado falso do RADIUS por estar sem pinning de CA e envia o desafio MSCHAPv2.",
      "mitigation": "Configurar perfil Wi-Fi via MDM fixando a CA raiz confiável e o FQDN do servidor RADIUS, ou migrar para EAP-TLS."
    },
    {
      "name": "Ataque de Deautenticação em WPA2 Sem PMF",
      "symptom": "Atacante envia quadros de deauth forjados (sem proteção) para desconectar clientes e capturar o 4-way handshake visando crack offline ou Evil Twin.",
      "mitigation": "Habilitar 802.11w (Protected Management Frames — PMF), que já é obrigatório no WPA3."
    },
    {
      "name": "Senha Compartilhada (PSK) Nunca Rotacionada Após Desligamento",
      "symptom": "Ex-funcionário ou visitante continua acessando a rede interna porque o SSID corporativo usa WPA2-PSK único.",
      "mitigation": "Adotar 802.1X com RADIUS ligado ao diretório/IdP para revogação individual automática."
    }
  ],
  "codeExample": {
    "title": "FreeRADIUS + 802.1X (EAP-TLS) com Atribuição Dinâmica de VLAN por Contexto",
    "summary": "Trecho conceitual de configuração RADIUS aplicando EAP-TLS e retornando VLAN corporativa ou de quarentena conforme postura do dispositivo."
  },
  "quiz": {
    "wifi-fgv-1": {
      "question": "Uma empresa utiliza WPA2-PSK em sua rede sem fio. Um atacante próximo ao prédio enviou quadros de desautenticação forçada para desconectar um notebook corporativo, capturou o 4-Way Handshake durante a reconexão e quebrou a senha em laboratório por força bruta offline. Qual recurso do padrão WPA3-Personal elimina o ataque de dicionário offline na captura da troca inicial e impede a desautenticação não autenticada?",
      "options": [
        "TKIP com vetor de inicialização de 48 bits",
        "Handshake SAE (Simultaneous Authentication of Equals / Dragonfly) combinado com PMF (802.11w) obrigatório",
        "Cifra RC4 com CRC-32",
        "Desativação de criptografia com filtragem por endereço MAC",
        "Substituição do AES por DES"
      ],
      "explanation": "O WPA3 substitui PSK pelo protocolo SAE (com Forward Secrecy e resistência a dicionário offline) e torna obrigatório o PMF (802.11w) contra quadros de deauth forjados."
    },
    "wifi-fgv-2": {
      "question": "Em uma rede corporativa protegida por IEEE 802.1X, um colaborador conecta seu notebook (Suplicante) ao Access Point (Autenticador). Qual afirmação descreve corretamente o fluxo de decisão da autenticação?",
      "options": [
        "O Access Point valida localmente a senha em sua própria tabela e não se comunica com servidores externos",
        "O RADIUS envia a chave privada da CA para o Access Point descriptografar o tráfego TLS do navegador",
        "O protocolo 802.1X funciona apenas em redes Wi-Fi, sendo incompatível com switches cabeados Ethernet",
        "O Access Point atua como intermediário (pass-through), encapsulando mensagens EAP via RADIUS para o Servidor de Autenticação, que aprova ou nega o acesso",
        "O Suplicante assume o papel de servidor DNS da sub-rede"
      ],
      "explanation": "No 802.1X, o AP/Switch é apenas o Autenticador que bloqueia ou libera a porta controlada conforme a resposta do Servidor de Autenticação (RADIUS/Diameter)."
    },
    "wifi-fgv-3": {
      "question": "Durante um teste de Evil Twin em uma rede Wi-Fi corporativa usando PEAP-MSCHAPv2, um atacante subiu um Access Point falso com o mesmo SSID e conseguiu capturar credenciais porque os notebooks dos usuários aceitaram um certificado autoassinado desconhecido. Qual medida estrutural elimina o uso de senhas na autenticação Wi-Fi corporativa?",
      "options": [
        "Migrar para EAP-TLS com autenticação mútua por certificados X.509 provisionados via MDM/PKI",
        "Reduzir o tamanho do SSID",
        "Converter a rede para WEP de 128 bits",
        "Ativar ocultação de SSID (Hidden SSID) mantendo PEAP sem validação de certificado",
        "Desabilitar a porta UDP 1812 no RADIUS"
      ],
      "explanation": "O EAP-TLS realiza autenticação mútua via certificados X.509 em ambos os lados sem trafegar senhas, mitigando roubo de credenciais em Evil Twin."
    },
    "wifi-fgv-4": {
      "question": "Qual padrão Wi-Fi introduziu pela primeira vez a substituição obrigatória de RC4/TKIP pelo algoritmo criptográfico AES-CCMP?",
      "options": [
        "WEP",
        "WPA original",
        "WPA2 (IEEE 802.11i)",
        "802.11b sem criptografia",
        "Bluetooth BR/EDR"
      ],
      "explanation": "WEP e WPA (TKIP) utilizavam RC4; o AES-CCMP foi introduzido pelo padrão IEEE 802.11i (WPA2)."
    },
    "wifi-fgv-5": {
      "question": "Em uma arquitetura Zero Trust para acesso sem fio, o servidor NAC/RADIUS consulta em tempo real sinais do MDM e do EDR antes de liberar a VLAN corporativa ao usuário já autenticado. Se o endpoint estiver sem criptografia de disco ou com vulnerabilidade crítica ativa, ele é direcionado automaticamente para uma VLAN de remediação. Esse conceito corresponde a:",
      "options": [
        "Zone walking em DNSSEC",
        "Autenticação estática por chave WEP",
        "Filtragem stateless por porta UDP",
        "MAC Flooding controlado",
        "Autenticação baseada em contexto e avaliação contínua de postura do dispositivo"
      ],
      "explanation": "A autenticação baseada em contexto avalia sinais de risco e postura do dispositivo (local, horário, MDM/EDR) para aplicar controle de acesso dinâmico."
    },
    "wifi-ceb-1": {
      "question": "(Inédita — Cebraspe) O padrão WEP utiliza o algoritmo AES-CCMP com vetor de inicialização de 128 bits, sendo considerado adequado para redes corporativas atuais.",
      "options": [
        "Certo",
        "Errado"
      ],
      "explanation": "Errado. WEP usa RC4 com IV de 24 bits e CRC-32, sendo totalmente obsoleto e vulnerável."
    },
    "wifi-ceb-2": {
      "question": "(Inédita — Cebraspe) O protocolo TKIP, adotado no WPA original como solução transitória sobre hardware legado do WEP, ampliou o IV para 48 bits e substituiu o CRC-32 pelo código de integridade MIC (Michael).",
      "options": [
        "Certo",
        "Errado"
      ],
      "explanation": "Certo. O WPA/TKIP foi projetado para rodar em hardware WEP existente com essas melhorias temporárias antes da chegada do AES-CCMP no WPA2."
    },
    "wifi-ceb-3": {
      "question": "(Inédita — Cebraspe) No padrão WPA3, a proteção de quadros de gerenciamento (PMF — IEEE 802.11w) tornou-se obrigatória, mitigando ataques de desautenticação forçada.",
      "options": [
        "Certo",
        "Errado"
      ],
      "explanation": "Certo. Diferentemente do WPA2 (em que o 802.11w era opcional), o WPA3 exige PMF obrigatório."
    },
    "wifi-ceb-4": {
      "question": "(Inédita — Cebraspe) Na arquitetura IEEE 802.1X, o Access Point (Autenticador) é responsável por armazenar localmente as senhas de todos os usuários da empresa.",
      "options": [
        "Certo",
        "Errado"
      ],
      "explanation": "Errado. O AP atua apenas como pass-through encaminhando mensagens EAP para o Servidor de Autenticação (RADIUS/Diameter)."
    },
    "wifi-ceb-5": {
      "question": "(Inédita — Cebraspe) O método EAP-TLS exige certificado digital X.509 tanto no servidor de autenticação quanto no cliente (suplicante), realizando autenticação mútua sem tráfego de senhas.",
      "options": [
        "Certo",
        "Errado"
      ],
      "explanation": "Certo. Essa autenticação mútua por certificados torna o EAP-TLS o método EAP mais robusto para ambientes gerenciados."
    },
    "wifi-ceb-6": {
      "question": "(Inédita — Cebraspe) Em redes Wi-Fi abertas configuradas com WPA3-Enhanced Open (OWE — Opportunistic Wireless Encryption), o tráfego entre o cliente e o Access Point permanece em texto claro, sem criptografia.",
      "options": [
        "Certo",
        "Errado"
      ],
      "explanation": "Errado. OWE realiza troca Diffie-Hellman oportunista para criptografar o enlace aéreo mesmo em redes abertas sem senha."
    },
    "wifi-ceb-7": {
      "question": "(Inédita — Cebraspe) O protocolo SAE (Simultaneous Authentication of Equals) do WPA3-Personal oferece Forward Secrecy e resistência contra ataques de dicionário offline após captura do handshake.",
      "options": [
        "Certo",
        "Errado"
      ],
      "explanation": "Certo. Cada tentativa de adivinhação no SAE exige interação ativa com o ponto de acesso, inviabilizando quebra offline."
    },
    "wifi-ceb-8": {
      "question": "(Inédita — Cebraspe) Ocultar a transmissão do SSID (Hidden SSID) impede que ferramentas de captura passiva identifiquem o nome da rede sem fio quando clientes legítimos se associam.",
      "options": [
        "Certo",
        "Errado"
      ],
      "explanation": "Errado. Probe Requests e Association Requests enviados pelos clientes revelam o SSID em claro; ocultar SSID é apenas segurança por obscuridade."
    },
    "wifi-ceb-9": {
      "question": "(Inédita — Cebraspe) A autenticação baseada em contexto integra sinais como postura do dispositivo, localização e horário para decidir dinamicamente pela concessão, bloqueio ou restrição de acesso à rede.",
      "options": [
        "Certo",
        "Errado"
      ],
      "explanation": "Certo. Trata-se de princípio essencial do Zero Trust aplicado ao controle de acesso à rede (NAC / Conditional Access)."
    },
    "wifi-ceb-10": {
      "question": "(Inédita — Cebraspe) O padrão IEEE 802.1X aplica-se exclusivamente a redes sem fio 802.11, não podendo ser utilizado em portas de switches Ethernet cabeadas.",
      "options": [
        "Certo",
        "Errado"
      ],
      "explanation": "Errado. O 802.1X é controle de acesso baseado em portas aplicável tanto a redes cabeadas (IEEE 802.3) quanto sem fio (IEEE 802.11)."
    }
  },
  "interviewQuestions": [
    {
      "prompt": "Explique a evolução de segurança entre WEP, WPA, WPA2 e WPA3.",
      "strongAnswerHint": "WEP usava RC4 com IV de 24 bits quebrável em minutos; WPA usou TKIP ainda sobre RC4 como ponte; WPA2 adotou AES-CCMP forte, mas o modo PSK permitia dicionário offline; WPA3 trouxe SAE (Dragonfly), Forward Secrecy e PMF obrigatório."
    },
    {
      "prompt": "Como o 802.1X impede que um dispositivo não autorizado trafegue na rede mesmo conectado ao switch ou AP?",
      "strongAnswerHint": "A porta do Autenticador mantém o estado controlado bloqueado para tráfego IP, permitindo apenas quadros EAPoL até que o RADIUS aprove a autenticação e libere a porta (ou atribua uma VLAN)."
    }
  ],
  "furtherReadingNotes": [
    "Visão oficial dos recursos de WPA3-Personal (SAE), WPA3-Enterprise e PMF.",
    "Especificação base do framework EAP usado sobre 802.1X."
  ],
  "theory": [
    {
      "title": "1. WEP (Wired Equivalent Privacy)",
      "summary": "Primeiro padrão de segurança Wi-Fi (IEEE 802.11, 1997), hoje completamente obsoleto e quebrável em segundos.",
      "keyPoints": [
        "Usa cifra de fluxo RC4 com vetor de inicialização (IV) de apenas 24 bits e verificação de integridade ICV baseada em CRC-32 (linear, não criptográfico).",
        "A reutilização rápida de IVs permite recuperar a chave estática por ataques estatísticos (FMS / PTW)."
      ],
      "cebraspeTraps": [
        "PEGADINHA: 'O padrão WEP utiliza algoritmo AES-CCMP e é seguro para redes corporativas' -> ERRADO! WEP usa RC4 com IV de 24 bits; quem introduziu AES-CCMP foi o WPA2."
      ]
    },
    {
      "title": "2. WPA (Wi-Fi Protected Access)",
      "summary": "Padrão de transição criado sobre o hardware legado do WEP para corrigir suas falhas críticas enquanto o 802.11i não era finalizado.",
      "keyPoints": [
        "Ainda usa RC4, mas com protocolo TKIP (Temporal Key Integrity Protocol): mistura chaves por pacote, amplia o IV para 48 bits e substitui CRC-32 por MIC (Michael).",
        "Também está obsoleto e vulnerável a ataques contra o TKIP; não deve ser usado."
      ]
    },
    {
      "title": "3. WPA2 (IEEE 802.11i)",
      "summary": "Substituiu RC4/TKIP pelo algoritmo criptográfico forte AES-CCMP (AES em modo Counter com CBC-MAC para autenticidade e integridade).",
      "keyPoints": [
        "Modo Pessoal (WPA2-PSK): utiliza chave pré-compartilhada e 4-Way Handshake; vulnerável a ataque de dicionário offline se a senha for fraca (captura do handshake).",
        "Modo Enterprise: integra-se ao padrão IEEE 802.1X + servidor RADIUS."
      ]
    },
    {
      "title": "4. WPA3",
      "summary": "Padrão moderno que corrige as fraquezas de dicionário offline do WPA2-PSK e torna obrigatória a proteção de quadros de gerenciamento.",
      "keyPoints": [
        "Substitui PSK pelo handshake SAE (Simultaneous Authentication of Equals / Dragonfly), oferecendo Forward Secrecy e resistência a força bruta offline.",
        "Torna obrigatório o PMF (Protected Management Frames — 802.11w), mitigando ataques de desautenticação forçada.",
        "Em redes abertas (WPA3-Enhanced Open / OWE), criptografa o tráfego sem exigir senha."
      ]
    },
    {
      "title": "5. IEEE 802.1X & EAP (Extensible Authentication Protocol)",
      "summary": "Arquitetura padrão de controle de acesso à rede baseado em portas (cabeada 802.3 ou sem fio 802.11), separando Suplicante (cliente), Autenticador (Switch/AP) e Servidor de Autenticação (RADIUS/Diameter).",
      "keyPoints": [
        "EAP é o framework de transporte de autenticação (não um método único): o AP atua apenas como ponte até o RADIUS liberar a porta controlada.",
        "EAP-TLS: autenticação mútua por certificados X.509 (mais segura); PEAP / EAP-TTLS: túnel TLS protege credenciais internas (usuário/senha) usando certificado apenas no servidor."
      ],
      "cebraspeTraps": [
        "PEGADINHA: 'No 802.1X, o Access Point valida diretamente a senha do usuário em seu banco local' -> ERRADO! O AP é apenas o Autenticador (pass-through) que encaminha as mensagens EAP para o Servidor de Autenticação (RADIUS)."
      ]
    },
    {
      "title": "6. Autenticação Baseada em Contexto",
      "summary": "Avaliação contínua e adaptativa de sinais de risco (localização, horário, postura/conformidade do dispositivo, rede de origem e comportamento) para decidir se o acesso é permitido, bloqueado ou exige MFA adicional.",
      "keyPoints": [
        "Pilar de arquiteturas Zero Trust: a confiança nunca é definitiva após o login inicial.",
        "Integra sinais de MDM/EDR (disco criptografado, SO atualizado) com regras de acesso dinâmico (NAC / Conditional Access)."
      ]
    }
  ]
};
