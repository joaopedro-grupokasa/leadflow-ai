# LeadFlow AI 0.3 — atualização do piloto

Esta distribuição contém o projeto inteiro, com as correções e funcionalidades abaixo. Não contém dados de clientes, tokens ou credenciais. Não está liberada para automação em produção.

## Instalação sobre a versão 0.2
1. Mantenha a IA desligada e o número real desconectado. Faça backup do banco e do repositório. Não apague tabelas nem reimporte leads.
2. Supabase > SQL Editor > New query: execute `upgrade03.sql` inteiro. A migração acrescenta campos e tabelas e desliga a IA da empresa piloto. Não execute `database.sql` para reinstalar uma base que já existe. `upgrade.sql` é o script anterior, necessário apenas para instalações anteriores à 0.2.
3. Extraia este ZIP. No GitHub Desktop, selecione o repositório leadflow-ai, abra Repository > Show in Explorer. Copie o conteúdo extraído sobre a pasta do repositório, aceite substituir arquivos; não apague `.git`. Revise a lista de alterações, Commit to main e Push origin. Não inclua planilhas nem credenciais.
4. Vercel > Deployments: confira a publicação do novo commit, com status Ready e Current. Mantenha as variáveis existentes. Não precisa recriar a conta de serviço. O `GOOGLE_CALENDAR_ID` deve ser o ID explícito da agenda compartilhada, não `primary`. A conta de serviço precisa de permissão para alterar eventos. Habilite Google Calendar API no projeto Google Cloud.
5. Abra o painel, Ctrl+F5, entre novamente. Na Agenda, escolha a data e clique Consultar agenda Google. Horários verdes estão livres; cinza está ocupado ou no passado. Se houver erro de configuração ou permissão, será exibido separadamente. Selecione horário e contato de teste (a autorização de IA não é necessária para agendamento manual). Confirme no Google Calendar. Se a criação externa falhar depois da reserva interna, reconcilie a reserva antes de repetir. Não use clientes reais para teste.
6. Em Produtos, clique Gerar empreendimentos pelo catálogo: utiliza os arquivos já sincronizados. A identificação depende da hierarquia Cidade/Empreendimento ou Outras Cidades/Cidade/Empreendimento. Revise nomes e fichas antes de aprovar. Em Drive, Sincronizar catálogo percorre as pastas em lotes, mostra contagem e gera cadastros ao final; mantenha a aba aberta. Se interromper, clique novamente para retomar. Evite sincronizar em duas abas simultaneamente.
7. Em CRM, clique Auditar base. O resultado é somente diagnóstico, não remove registros. Em Privacidade, confira bloqueios, cadastre contatos pessoais e mantenha a IA desligada. Desbloquear envia o contato para revisão, não autoriza automaticamente.
8. Teste somente com o número e destinatários de teste Meta, usando a configuração existente. Não conecte o número comercial definitivo nem importe seu histórico pessoal.

## O que foi alterado
- Calendário: diferencia erros freeBusy de conflitos, consulta horários em intervalos de 15 minutos para visitas de 45 minutos, agenda manual sem exigir consentimento para IA, cancelamento e registro pós-visita. A proteção de contatos pessoais continua ativa. A reserva interna evita sobreposição quando a restrição do banco está instalada.
- Drive: varredura paginada e retomável com contagem, desativação de arquivos ausentes após uma varredura completa, criação de produtos candidatos por pasta, ficha editável e fontes.
- CRM: auditoria de números, cabeçalhos CSV adicionais, pesquisa na seleção de cliente, mensagens de erro limpas ao navegar. Importação permanece CSV.
- Privacidade: lista de bloqueios e desbloqueio para revisão. Interface com navegação lateral responsiva.
- Testes locais: `npm test` e `node --check` para os JavaScripts. Nenhuma credencial externa foi usada nos testes locais.

## Limitações e requisitos antes de operação real
Esta versão NÃO implementa leitura semântica de PDFs, Excel ou imagens, cron automático a cada 15 minutos, agendamento conversacional, calendário semanal/mensal, reagendamento, importação Excel direta, envio autônomo de follow-ups, campanhas automáticas, comandos administrativos no WhatsApp, ou auditoria completa de produção. Os nomes de produtos são candidatos derivados de pastas, não fatos extraídos dos materiais. O catálogo ainda percorre a árvore completa em cada nova sincronização. A IA continua limitada aos contatos explicitamente autorizados e números de teste. A régua de follow-up ainda é uma fila de revisão. As integrações e migração não foram executadas no ambiente real; a validação de ponta a ponta com Google, Supabase e Meta permanece necessária.
