# Roleta da Aliança

Crie um Web App responsivo, gratuito e comunitário de sorteio de roleta para líderes de alianças (R4/R5) administrarem sorteios de forma transparente, prática e justa, sem qualquer fim comercial ou monetização.



1. IDENTIDADE VISUAL E CORES:

- Tema escuro (Dark Mode) moderno para destacar as cores principais.

- Cores predominantes: Azul vibrante (#0052D4 / #1E3A8A) e Laranja energético (#FF512F / #F97316) aplicados em degradês nos botões, bordas, títulos e na roleta.

- Tipografia estilo gamer/esports, com micro-interações e efeitos de brilho (glow).



2. CRÉDITOS OBRIGATÓRIOS E PROPÓSITO COMUNITÁRIO:

- Exiba de forma bem visível, elegante e fixa no cabeçalho (subtítulo) e no rodapé (footer) da aplicação o texto exato:

  "Desenvolvido por: UREK BR - aliança AmGD #2099."

- Adicione um selo discreto ao lado dos créditos: "Ferramenta 100% Gratuita para a Comunidade • Proibido uso comercial".



3. SISTEMA MULTI-ALIANÇA (SALAS EXCLUSIVAS):

- Na tela inicial, permita duas ações simples:

  a) "Criar Sala da Aliança": O líder R5/R4 informa o Nome/Tag da Aliança (ex: AmGD #2099) e cria uma Senha/PIN de Administrador. O sistema gera um link único (ex: /aliança/amgd-2099) para ele compartilhar com seus membros.

  b) "Entrar em uma Sala": Campo rápido para buscar ou colar o código da aliança.

- Isolamento de dados: Cada aliança tem sua própria lista de inscritos, sua própria senha de ADM e seu próprio histórico independente.



4. CONTROLE DE ACESSO DENTRO DA SALA (MEMBROS VS. ADM R4/R5):

- Acesso Público (Membros): Qualquer jogador com o link da aliança vê a roleta, os inscritos atuais, o histórico transparente e um campo destacado para digitar seu "Nickname no Jogo" e clicar em "Participar" (com trava contra nicks duplicados ou vazios).

- Modo Administrador (R4/R5): Botão no topo ("Painel R4/R5") que libera, mediante a senha criada para aquela sala, as funções de:

  a) Girar a roleta.

  b) Adicionar manualmente ou remover qualquer nickname da lista.

  c) Limpar a lista atual para o próximo sorteio (mantendo o histórico salvo).



5. O PERSONAGEM MASCOTE ANIMADO:

- Utilize a imagem do personagem que anexei (ou crie um mascote gamer estilizado em SVG caso nenhuma imagem seja enviada) posicionado junto à roleta.

- Animações fluidas (via Framer Motion):

  - Parado (Idle): Movimentos engraçados e contínuos (olhando para os lados, balançando no ritmo, piscando ou dando pulinhos impacientes).

  - Girando: Animação de ação/esforço empurrando e impulsionando a roleta.

  - Vencedor: Pula de alegria, comemora e solta partículas/estrelas.



6. A ROLETA E ANÚNCIO DO VENCEDOR:

- Roleta interativa dividindo as fatias igualmente entre os inscritos atuais, alternando tons de azul e laranja em degradê.

- Física realista ao girar (acelera e desacelera suavemente com efeito sonoro opcional de clique).

- Modal de Vitória: Explode confetes na tela e exibe um card animado com a mensagem:

  "Parabéns [NICKNAME DO SORTEADO], você é o condutor de hoje! Escolha seu convidado VIP."

- O vencedor é registrado automaticamente no histórico com data e hora.



7. HISTÓRICO TRANSPARENTE DE SORTEADOS:

- Logo abaixo da roleta, exiba a seção "Histórico de Condutores" visível para todos os membros, listando do mais recente para o mais antigo: Nickname do Vencedor, Data (DD/MM/AAAA) e Hora exata (HH:MM).



8. BANCO DE DADOS (SUPABASE):

- Estruture as tabelas no Supabase (aliancas, participantes, historico) com atualização em tempo real para que todos os membros da sala vejam os nicks entrando e a roleta girando com transparência total.

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/d71f26cf-66f9-40ed-b36d-41d56593e572).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
