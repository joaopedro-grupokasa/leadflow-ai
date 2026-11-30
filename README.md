# LeadFlow AI — versão piloto 0.1

## 1. Supabase
Abra o projeto existente leadflow-ai > SQL Editor > New query. Cole o conteúdo de database.sql e execute. O script preserva as tabelas e dados do esquema anterior e centraliza acesso pelo backend. Crie seu usuário em Authentication > Users se ainda não existir. Execute a consulta abaixo, substituindo o e-mail pelo seu:

```sql
insert into public.company_members(company_id,user_id,role)
select c.id,u.id,'owner' from public.companies c cross join auth.users u
where c.slug='grupo-kaza' and lower(u.email)=lower('SEU_EMAIL_AQUI')
on conflict(company_id,user_id) do update set role='owner';
```
Confira: `select c.name,m.role,u.email from public.company_members m join public.companies c on c.id=m.company_id join auth.users u on u.id=m.user_id;`

## 2. GitHub
Extraia o ZIP. Abra joaopedro-grupokasa/leadflow-ai. Add file > Upload files (ou uploading an existing file, se vazio). Envie o conteúdo da pasta, não o ZIP nem uma pasta externa adicional. Confirme o commit na branch main. package.json, vercel.json, api/ e public/ devem ficar na raiz. Inclua .gitignore e .env.example (sem segredos). Não envie credenciais JSON.

## 3. Vercel
Add New > Project > Import leadflow-ai. Project Name: leadflow-ai, Root Directory: ./, Framework Preset: Other. O vercel.json define public como saída estática; as funções Node ficam em api/. Não configure comando de build manual. Use um plano permitido para uso comercial. Em Environment Variables, adicione SUPABASE_URL (Project URL, sem barra final), SUPABASE_PUBLISHABLE_KEY (publishable/anon), SUPABASE_SECRET_KEY (secret/service_role). Configure as variáveis do arquivo .env.example conforme necessário. Nunca exponha a secret key em código de navegador. Deploy. Abra o endereço gerado e faça login. Se já fez deploy, alterações nas variáveis exigem redeploy.

## 4. Teste do CRM
Importar > selecione CSV UTF-8 de teste (nome;telefone;empreendimento), exportado do Excel. Cada aba deve ser exportada separadamente; selecione vários CSVs. Duplicados por telefone são ignorados. Números nacionais de 10/11 dígitos recebem 55; internacionais devem incluir + e DDI. Revise números ambíguos. Confira contagens e edite fichas. Leads sem histórico começam como desconhecidos. A aba Ligações mostra contatos com autorização registrada e sem resposta há mais de 7 dias. Não é uma lista de disparo automático.

## 5. Google Drive
No Google Cloud habilite Drive API, crie conta de serviço e compartilhe a pasta EMPREENDIMENTOS somente como leitor. Na Vercel, configure GOOGLE_CLIENT_EMAIL e GOOGLE_PRIVATE_KEY a partir do JSON da conta de serviço (não envie o JSON ao GitHub). Após redeploy, abra Drive > Sincronizar catálogo. A pasta inicial está cadastrada no Supabase. Este sincronizador cataloga metadados e links; não extrai conteúdo de PDFs, imagens ou planilhas e não remove arquivos que desapareceram. Pastas muito grandes podem exceder o tempo da função; uma sincronização interrompida pode deixar resultados parciais.

## 6. OpenAI
Na plataforma OpenAI crie uma chave e configure faturamento. Na Vercel defina OPENAI_API_KEY e OPENAI_MODEL (exemplo: gpt-4.1-mini, se disponível na sua conta). Redeploy. CRM > Abrir lead > Gerar sugestão de resposta. A sugestão usa histórico textual recente e ficha; não consulta conteúdo dos documentos nem envia mensagens. Revise antes de usar. Dados pessoais devem ser tratados conforme LGPD e permissões da empresa.

## 7. WhatsApp — monitoramento piloto
Primeiro utilize um número de teste oficial da Meta. Não migre nem exclua sua conta WhatsApp Business existente. Para o número real, verifique elegibilidade de Coexistence com um provedor oficial. Configure WHATSAPP_APP_SECRET, WHATSAPP_VERIFY_TOKEN (segredo aleatório escolhido por você) e WHATSAPP_PHONE_NUMBER_ID na Vercel. No SQL Editor, associe o ID oficial do número (não o telefone) à empresa:

```sql
insert into public.leadflow_channels(company_id,phone_number_id)
select id,'ID_DO_NUMERO_META' from public.companies where slug='grupo-kaza'
on conflict(company_id) do update set phone_number_id=excluded.phone_number_id;
```
Após redeploy, configure a URL de callback HTTPS do seu domínio Vercel + /api/whatsapp na Meta, com o mesmo verify token. Assine eventos messages e, quando disponível na integração, eventos de eco de mensagens do aplicativo. O endpoint verifica assinatura HMAC e associação do número à empresa. Envie mensagens de teste e confira CRM > histórico. Não há envio pela API nesta versão. Eventos de histórico em massa, áudio, mídia, estados de entrega e variações de eco de provedores ainda não são tratados integralmente; não considere a base antiga sincronizada. Classificação inicial usa direção da mensagem, não interpretação contextual. Não habilite automação em clientes reais antes de testar a integração.

## 8. Agenda e lançamentos
Agenda interna: escolha cliente, início e fim em Brasília. O banco impede sobreposição de horários confirmados. Não sincroniza Google Agenda nem envia confirmações ao cliente. Produtos: cadastre características manualmente, clique Cruzar carteira para obter score por cidade, bairro, orçamento e dormitórios. Score não é probabilidade de venda; dados ausentes não contam. Contatos com permissão desconhecida não devem receber campanhas.

## 9. Validação e limites
Testes locais: npm test (normalização, score, assinatura), node --check public/app.js, api/data.js, api/whatsapp.js. Não foram realizados testes em Supabase real, Meta, Google, OpenAI ou deploy Vercel. Este é um MVP instalável, não um SaaS pronto para produção. Não inclui atendimento autônomo, follow-up com envio, campanhas automáticas, assistente administrativo via WhatsApp, importação XLSX nativa, histórico completo, extração de conteúdo do Drive, Google Calendar, cobrança, filas robustas, auditoria completa ou onboarding multiempresa automático. O banco/backend permitem associação a múltiplas empresas, mas a operação piloto deve ser validada antes de comercializar. Faça revisão de segurança, testes de isolamento, concorrência de webhooks e retenção de dados antes da produção. Sessão do painel é mantida em memória e exige novo login ao recarregar ou expirar.
