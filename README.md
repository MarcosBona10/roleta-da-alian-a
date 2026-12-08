# 🎰 Roleta da Aliança — Last War: Survival

> **Ferramenta comunitária, independente e 100% gratuita para líderes de alianças (R4/R5) administrarem sorteios diários e transparentes.**

[![Status](https://img.shields.io/badge/Status-100%25%20Gratuito-success?style=for-the-badge)](#)
[![Community](https://img.shields.io/badge/Uso-Exclusivo%20Comunitário-orange?style=for-the-badge)](#)
[![License](https://img.shields.io/badge/Licen%C3%A7a-CC%20BY--NC--SA%204.0-blue?style=for-the-badge)](#licen%C3%A7a-e-termos-de-uso)

---

## 🛡️ Sobre o Projeto

Este aplicativo foi idealizado e construído sob medida para a comunidade do jogo **Last War: Survival**. Ele resolve o desafio diário de líderes e oficiais de aliança realizarem o sorteio de condutores de caminhão, vagas e eventos de forma rápida, justa, pública e blindada contra fraudes ou manipulações.

---

## ⚡ Principais Recursos

- **Multi-Aliança com Isolamento Total:** Cada aliança cria sua própria sala personalizada (`/alianca/sua-tag`), com dados, histórico e configurações totalmente separados.
- **Hierarquia Segura de 3 Credenciais:**
  - **Senha da Sala (6 caracteres):** Para os membros entrarem e acompanharem o sorteio.
  - **PIN R4/R5 (6 dígitos):** Acesso ao painel administrativo (girar roleta, excluir membros, importar em lote, trocar brasão).
  - **Chave Mestra R5:** Exclusiva do líder supremo (R5) para alterar o PIN dos R4 ou apagar a sala.
- **Roleta Dinâmica de Alta Precisão:**
  - Suporte para até **100 participantes**.
  - Visual gamer nas cores oficiais da aliança: **Azul vibrante, Preto e Laranja**.
  - Tipografia de alto contraste com contornos reforçados para máxima nitidez em qualquer dispositivo.
  - Centro temático com a marca **LAST WAR**.
  - Revelação sincronizada com o fim do giro da roleta (sem spoilers no histórico).
- **Regras de Convivência e Justiça:**
  - **Patentes no Sorteio:** Identificação visual da patente do membro (R1, R2, R3, R4 ou R5) na roleta, no painel de inscritos e no pódio do vencedor.
  - **Cooldown Justo de 5 Minutos:** Membros sorteados voltam a ser elegíveis após 5 minutos, garantindo rotatividade sem exclusão permanente.
  - **Proteção Anti-Tumulto (1 Hora):** Membro excluído pela liderança não pode reinserir seu nome por 60 minutos, a menos que um R4/R5 o adicione manualmente.
- **Relógio de Guerra HUD Digital:** Visor com o **Horário Oficial do Servidor (UTC-2)** e o **Horário Local do Jogador** em tempo real.
- **Painel de Vagas em Tempo Real:** Monitor de preenchimento (0 a 100 inscritos) e censo detalhado por patente.
- **Brasão Personalizado com Lightbox:** Cada aliança pode carregar seu brasão, com visualização ampliada em alta resolução ao clicar na imagem.
- **Trilha Sonora Integrada:** Player global com controles de reprodução e tema sonoro marcante.
- **Internacionalização (i18n):** Tradução completa para múltiplos idiomas (Português, Inglês, Espanhol, Francês, Alemão, Russo, Chinês, Japonês e Coreano).

---

## 🛠️ Tecnologias Utilizadas

- **Frontend:** [React](https://react.dev/) + [TanStack Start](https://tanstack.com/start) + [Tailwind CSS](https://tailwindcss.com/)
- **Componentes:** [Radix UI](https://www.radix-ui.com/) + Lucide Icons + Canvas-Confetti
- **Backend & Banco de Dados:** PostgreSQL com Row Level Security (RLS) e Stored Procedures protegidas com criptografia bcrypt
- **Design System:** Gamer Neon Dark Theme (#0052D4 / #1E3A8A / #FF512F / #F97316)

---

## 🚀 Como Executar Localmente

### Pré-requisitos
- [Node.js](https://nodejs.org/) (versão 20 ou superior) ou [Bun](https://bun.sh/)
- Gerenciador de pacotes `bun` ou `npm`

### Instalação
```bash
# Clone o repositório
git clone https://github.com/SEU-USUARIO/NOME-DO-REPOSITORIO.git

# Acesse o diretório
cd NOME-DO-REPOSITORIO

# Instale as dependências
bun install
# ou: npm install

# Inicie o servidor de desenvolvimento
bun run dev
# ou: npm run dev
