# Aprovação de conteúdo white-label

Painel para agências e link de aprovação para o cliente final. Next.js, Tailwind e TypeScript.

## Antes de subir: a cara da agência

Abra `lib/seed.ts`. No começo do arquivo ficam nome, cores, rodapé e WhatsApp do atendimento.
Para o logo, crie a pasta `public`, coloque o arquivo nela e troque `logo: null` por `logo: "/logo.png"`.
Tudo isso também pode ser mudado ao vivo, na tela Identidade.

## Rodar no computador

Precisa do Node 20.9 ou mais novo.

    npm install
    npm run dev

Abra http://localhost:3000. Aqui a aba anônima já funciona, sem configurar nada.

## Subir no GitHub e na Vercel

1. Crie um repositório vazio no GitHub e, dentro desta pasta:

       git init
       git add .
       git commit -m "Demo de aprovação white-label"
       git branch -M main
       git remote add origin https://github.com/SEU-USUARIO/SEU-REPO.git
       git push -u origin main

2. Na Vercel: Add New, Project, escolha o repositório e clique em Deploy.
3. No projeto da Vercel, abra **Storage**, crie um banco **Upstash Redis** (há plano gratuito) e conecte ao projeto, sem mudar o prefixo das variáveis.
4. Em Deployments, faça **Redeploy**.

O passo 3 é o que faz a aba anônima e o celular do cliente funcionarem: eles não enxergam o LocalStorage do seu navegador.
Para conferir, o rodapé do menu deve mostrar **Sincronizado**. Se mostrar "Só neste navegador", o Redis não está conectado.

## Roteiro da demo

1. **Identidade**: suba o logo, clique em "Usar cores do logo" ou escolha uma paleta.
2. **Integrações**: Conectar no Notion, Importar posts, Ver no calendário.
3. **Calendário**: Subir arte manualmente. Dá para arrastar os posts entre os dias.
4. **Copiar link de aprovação** e abrir em aba anônima. Entre com `joao@empresa.com`; o código aparece na tela.
5. Veja a Grade do Instagram, aprove um, peça ajuste em outro e finalize a revisão.
6. De volta ao painel, o aviso aparece em poucos segundos. Abra o **Registro**.

Para mostrar o limite de rodadas: em Clientes, deixe o Café Serra Alta com 1 rodada. Peça ajuste, envie a nova versão pelo painel e peça ajuste de novo.
Para recomeçar, clique em "Sincronizado" no menu e em "Reiniciar demo".

## O que é simulado

- Conexão com Notion, Trello e ClickUp: importa posts de exemplo.
- Envio do código por e-mail ou WhatsApp: o código é gerado e conferido no navegador e aparece na tela.
- Aviso no WhatsApp: abre a conversa com o texto pronto; o envio não é automático.

## Antes de usar com cliente de verdade

- Não há login no painel. Quem tem o link do cliente consegue ler, por meios técnicos, os dados de todo o espaço. Use só dados fictícios.
- O código precisa ser gerado, enviado e conferido no servidor.
- O registro é encadeado por hash, então uma linha alterada é detectada. Para ser imutável de fato, precisa de banco com permissão só de inserção.
- As imagens ficam junto dos dados, reduzidas a 1000 px. Para volume real, use um armazenamento de arquivos.
