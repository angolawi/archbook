# COBERTURA.md — Diagnóstico de Editais (BACEN 2026 P4 & ANPD 2026 Cargo 4 TI)

> **Critérios de Status (frente ao padrão avançado de 9 pontos exigido):**
> - **completo**: atende integralmente aos 9 pontos (definição, funcionamento interno passo a passo, tabela comparativa, limitações/ataques, exceções de banca, base normativa com links, cenário banco/LGPD, 5 FGV + 10 Cebraspe C/E, discursiva com espelho).
> - **raso**: possui aula publicada no Archbook, mas em formato resumido (sem os 9 pontos completos, sem 5 FGV + 10 Cebraspe C/E, ou sem discursiva + espelho).
> - **ausente**: tópico não coberto em nenhuma aula publicada do Archbook.
>
> **Prioridade:**
> - **1 (Máxima)**: cai nas duas provas (BACEN P4 + ANPD Cargo 4 TI).
> - **2 (Alta)**: peso alto no BACEN P4 (Blocos 1–6 = 8 pts cada; Blocos 7–8 = 6 pts cada).
> - **3 (Complementar)**: exclusivo da ANPD (ou conhecimentos básicos/não-TI).

---

## 1. Matriz de Cobertura — BACEN 2026 (Auditor, Perfil 4 — Segurança Cibernética, Banca FGV)

| Item do Edital BACEN P4 | Peso | Aula Existente no Archbook | Status | Banca(s) | Prioridade |
| :--- | :---: | :--- | :---: | :---: | :---: |
| **1. Gestão de ameaças, vulnerabilidades e riscos cibernéticos** (1.1–1.8: GAV, classificação/priorização, avaliação/tratamento, impacto, risco residual, planos, KRIs, redução superfície de ataque) | 8 pts | `risk-vulnerability-patch` | **completo** | FGV + Cebraspe | **1** |
| **2.1–2.6 Defesa, Teams & CTI** (Red/Blue/Purple Team, BAS, TTPs, CTI, IoCs, MITRE ATT&CK) | 8 pts | `cti-purple-incident-response`, `network-app-attacks` | **completo** | FGV + Cebraspe | **1** |
| **2.7–2.8 SOC & Soluções** (SOC arquitetura/processos, SIEM, SOAR, EDR, XDR, NDR) | 8 pts | `network-defense-soc`, `cti-purple-incident-response` | **completo** (`cti-purple-incident-response`; `network-defense-soc` raso) | FGV + Cebraspe | **1** |
| **2.9–2.11 Resposta a Incidentes** (Identificação, classificação, investigação, contenção, erradicação, recuperação, prevenção de recorrência) | 8 pts | `cti-purple-incident-response` | **completo** | FGV + Cebraspe | **1** |
| **3.1–3.5 AppSec & DevSecOps** (Desenvolvimento seguro, DevSecOps, SAST, SonarQube, GitHub Enterprise, CodeQL, SDLC) | 8 pts | `appsec-devsecops-ai-security`, `devsecops-supply-chain` | **completo** | FGV + Cebraspe | **1** |
| **3.6–3.9 Segurança de IA e IA Generativa** (Riscos de IA/GenAI, proteção de dados institucionais, ameaças a IA, governança/controles) | 8 pts | `appsec-devsecops-ai-security`, `mlops-lifecycle` | **completo** | FGV + Cebraspe | **1** |
| **4.1–4.5 Segurança em Nuvem** (Pública/privada/híbrida/multicloud, IAM/Microsoft Entra ID, config segura, workloads/dados, responsabilidade compartilhada) | 8 pts | `cloud-containers-openshift` | **completo** | FGV + Cebraspe | **1** |
| **4.6–4.11 Contêineres, K8s & OpenShift** (Contêineres, K8s, Red Hat OpenShift, imagens/registros, segredos, isolamento/NetworkPolicy, CI/CD, runtime) | 8 pts | `cloud-containers-openshift`, `containers-kubernetes` | **completo** | FGV + Cebraspe | **1** |
| **5.1–5.3 Redes & Perímetro** (Arquitetura/segmentação, firewalls, proxies web, NAC, monitoramento de tráfego) | 8 pts | `zero-trust-iam-ad-hardening`, `network-defense-soc` | **completo** (`zero-trust-iam-ad-hardening`; `network-defense-soc` raso) | FGV + Cebraspe | **1** |
| **5.4–5.7 Identidades, AD & Zero Trust** (Autenticação, privilégios, Active Directory hardening DCs/ataques, Zero Trust, acesso contextual) | 8 pts | `zero-trust-iam-ad-hardening`, `oauth2-oidc`, `jwt-security`, `api-security` | **completo** (`zero-trust-iam-ad-hardening`; `oauth2-oidc` raso) | FGV + Cebraspe | **1** |
| **5.8–5.13 SOs, Hardening & Patching** (Windows Server, RHEL, Windows 11, hardening SOs, atualizações, auditoria, endpoints/credenciais) | 8 pts | `zero-trust-iam-ad-hardening`, `risk-vulnerability-patch` | **completo** | FGV + Cebraspe | **1** |
| **6.1–6.4 Criptografia Pós-Quântica (PQC)** (Fundamentos PQC, impactos quânticos, algoritmos/padrões FIPS 203-205, riscos e migração) | 8 pts | `post-quantum-hsm-pam` | **completo** | FGV | **2** |
| **6.5–6.7 HSM & Ciclo de Vida de Chaves** (Arquitetura/funcionamento HSM, geração, armazenamento, proteção, ciclo de vida, integração com apps) | 8 pts | `post-quantum-hsm-pam` | **completo** | FGV | **2** |
| **6.8–6.11 PAM** (Cofres de senhas, credenciais privilegiadas, MFA, menor privilégio, controle/monitoramento de sessões) | 8 pts | `post-quantum-hsm-pam` | **completo** | FGV (+ Cebraspe MFA) | **2** |
| **7.1–7.8 Arquitetura & Avaliação de Controles** (Preventivos/detectivos/responsivos, arquitetura SI, efetividade, priorização, indicadores, requisitos) | 6 pts | `security-architecture-bcm-dr` | **completo** | FGV | **2** |
| **7.9–7.12 Continuidade de Negócios (BCM) & DRP** (Resiliência cibernética, BIA, RTO, RPO, BCP/DRP, backup, restauração, testes) | 6 pts | `security-architecture-bcm-dr` | **completo** | FGV | **2** |
| **8.1–8.7 Governança, PPSI & Maturidade** (PPSI/MGI objetivos/estrutura, maturidade, lacunas, normas federais, governança, evolução institucional) | 6 pts | `governance-ppsi-csf-itil` | **completo** | FGV + Cebraspe | **1** |

---

## 2. Matriz de Cobertura — ANPD 2026 (Especialista em Regulação de Proteção de Dados — Cargo 4 TI, Banca Cebraspe)

### 2.1 Conhecimentos Específicos — Cargo 4 (TI)

| Item do Edital ANPD Cargo 4 (TI) | Aula Existente no Archbook | Status | Banca(s) | Prioridade |
| :--- | :--- | :---: | :---: | :---: |
| **SI 1–2: Normas e Frameworks** (NBR ISO/IEC 27001:2022 e 27002:2022, CIS Controls, NIST CSF) | `risk-vulnerability-patch`, `governance-ppsi-csf-itil` | **completo** | Cebraspe + FGV | **1** |
| **SI 3: IAM, SSO, SAML, OAuth 2.0, OIDC, MFA, FIDO2/WebAuthn, Biometria** | `oauth2-oidc`, `jwt-security`, `zero-trust-iam-ad-hardening` | **completo** (`zero-trust-iam-ad-hardening`; `oauth2-oidc` raso) | Cebraspe + FGV | **1** |
| **SI 4: Desenvolvimento Seguro** (SDL, CLASP, OWASP Top 10) | `appsec-devsecops-ai-security`, `api-security` | **completo** | Cebraspe + FGV | **1** |
| **SI 5: Segurança de Contêineres** (Docker, Kubernetes, runtime security) | `cloud-containers-openshift`, `containers-kubernetes` | **completo** | Cebraspe + FGV | **1** |
| **SI 6–7: Inteligência de Ameaças, OSINT, Esteganografia, Coleta de Evidências & Cadeia de Custódia** | `digital-forensics-custody-os`, `cti-purple-incident-response` | **completo** | Cebraspe (+ FGV CTI) | **1** |
| **Redes Seg 1.1: Firewall, IDS/IPS, AV, EDR, XDR, SOAR, SIEM, NAT, Proxy, VPN** | `network-defense-soc` | raso | Cebraspe + FGV | **1** |
| **Redes Seg 1.2: IPsec, DNSSEC, DMARC, DKIM, SPF** | `network-email-security-protocols` | raso | Cebraspe | **3** |
| **Redes Seg 1.3: Segurança Wi-Fi** (EAP, WEP, WPA, WPA2, WPA3, contexto, 802.1X) | `wireless-security` | raso | Cebraspe | **3** |
| **Redes Seg 1.4: Sniffers e Traffic Shaping** | `cebraspe-tcp-ip-headers-qos`, `network-defense-soc` | raso | Cebraspe | **3** |
| **Redes Seg 1.5: Ataques** (DoS/DDoS, botnets, phishing, zero-day, ping da morte, UDP/MAC flood, IP/ARP spoofing, buffer overflow, SQLi, XSS, DNS poisoning) | `network-app-attacks` | raso | Cebraspe + FGV | **1** |
| **Redes Seg 1.6: MITRE ATT&CK e APTs** | `cti-purple-incident-response` | **completo** | Cebraspe + FGV | **1** |
| **Redes Seg 1.7–1.10: PNCiber, PNSI, E-Ciber, PPSI (SGD/MGI)** | `governance-ppsi-csf-itil` | **completo** | Cebraspe + FGV | **1** |
| **Criptografia 1.1–1.3: Cifras Simétricas/Assimétricas & Modos** (RSA, AES, ECC, IDEA, Twofish, Blowfish, 3DES, RC4, modos de operação) | `crypto-classic-pki-signal` | **completo** | Cebraspe + FGV | **1** |
| **Criptografia 1.4–1.5: Diffie-Hellman, Protocolo Signal & Certificação Digital** | `crypto-classic-pki-signal`, `tls-mtls` | **completo** (`crypto-classic-pki-signal`; `tls-mtls` raso) | Cebraspe + FGV | **1** |
| **Criptografia 1.6–1.7: Hashes (MD5, SHA-1/2/3, colisões) & Ataques Criptográficos** (força bruta, criptoanálise, canal lateral, texto conhecido/escolhido, MITM) | `crypto-classic-pki-signal` | **completo** | Cebraspe + FGV | **1** |
| **Criptografia 1.8: Blockchain e Criptomoedas** | `crypto-classic-pki-signal` | **completo** | Cebraspe | **3** |
| **Malware 1–3: Taxonomia, Análise Estática/Dinâmica, Sandbox, Ofuscação/Packers, Engenharia Reversa, Debuggers & Assembly** | `malware-reverse-engineering` | **completo** | Cebraspe | **3** |
| **Bancos de Dados 1–6: Arquitetura, SGBDs Relacionais/Embarcados (SQLite), SQL, Transações/Logs, NoSQL, Multidimensionais** | `databases-sqlite-logs-nosql`, `relational-modeling-er`, `sql-fundamentals-joins`, `transactions-isolation`, `dimensional-modeling-dw` | **completo** | Cebraspe | **3** |
| **IA & ML 1–4: ML (sup/não-sup/semi/reforço/preditiva), Redes Neurais/DL, PLN/LLMs, IA Generativa** | `ai-ml-dl-nlp-llms`, `mlops-lifecycle`, `appsec-devsecops-ai-security` | **completo** | Cebraspe + FGV | **1** |
| **Dev Web, APIs & Linguagens 1–6: HTML/XML/JSON/REST/GraphQL, C/Java/JS/Python, POO vs Procedural, Controle, Tradutores (compiladores/ligadores/interpretadores), SonarQube** | `web-apis-languages-translators`, `api-security`, `appsec-devsecops-ai-security` | **completo** | Cebraspe | **3** |
| **SOs, Auditoria & Forense 1–4: Kernel/Memória/E/S, Sistemas de Arquivos (NTFS, FAT32, exFAT, EXT3/4, XFS), Recuperação Local/Nuvem, Windows/Linux/Android/iOS** | `digital-forensics-custody-os`, `zero-trust-iam-ad-hardening` | **completo** | Cebraspe + FGV | **1** |
| **Redes & Nuvem 1–7: Topologias, Comutação, Interconexão, OSI/TCP-IP/P2P, Ethernet/802.11/Bluetooth/Celular, Protocolos (IP/TCP/UDP/SCTP/ARP/TLS/OSPF/BGP/DNS/DHCP/ICMP/FTP/SFTP/SSH/HTTP/SMTP/IMAP/POP3), Redes TOR** | `tor-anonymity-network-security`, `osi-tcpip-architectures`, `core-ip-transport-routing`, `application-transfer-protocols`, `multiple-access-wireless-lans`, `routing-algorithms-multicast` | **completo** (`tor-anonymity-network-security`; aulas base de redes rasas) | Cebraspe | **3** |
| **Redes & Nuvem 8–10: Computação em Nuvem (modelos, infra, serviços)** | `cloud-containers-openshift` | **completo** | Cebraspe + FGV | **1** |
| **Governança TI & Legislação 1–3: ITIL 4, Marco Civil (logs), Res. CD/ANPD nº 15/2024** | `governance-ppsi-csf-itil`, `lgpd-anpd-marco-civil-eca` | **completo** | Cebraspe + FGV | **1** |

### 2.2 Conhecimentos Gerais / Proteção de Dados (ANPD)

| Item do Edital ANPD (Comum / Proteção de Dados) | Aula Existente no Archbook | Status | Banca(s) | Prioridade |
| :--- | :--- | :---: | :---: | :---: |
| **Proteção de Dados 1–5: Direitos Fundamentais, LGPD (Lei 13.709/2018), Res. 18/2024, Lei 15.211/2025 + Dec. 12.880/2026, Marco Civil + Dec. 12.975/12.976 (2026), ANPD + Regimento Res. 36/2026** | `lgpd-anpd-marco-civil-eca` | **completo** | Cebraspe | **3** (núcleo ANPD) |
| **Língua Portuguesa, Ética Pública, Noções de Regulação & Direito Administrativo** | — | ausente (fora do escopo TI/Ciber) | Cebraspe | **3** |

---

## 3. Resumo Quantitativo do Diagnóstico

- **Editais lidos integralmente:** `bacen.md` (Perfil 4: 60 pts específicos + 2 discursivas de 30 linhas) e `anpd.md` (Cargo 4 TI + Proteção de Dados + Comum).
- **Itens mapeados:** 41 blocos/sub-blocos técnicos.
- **Status atual:**
  - `completo` (padrão 9 pontos): **0**
  - `raso` (precisa de aprofundamento para o padrão de 9 pontos): **39**
  - `ausente` (sem aula dedicada no Archbook): **2** (`Dev Web/Linguagens C-Java-JS-Python/Tradutores` e bloco não-TI; além de subtópicos pontuais como `SQLite/Logs de BD`, `Fundamentos ML/DL/PLN` e `Redes TOR`).
