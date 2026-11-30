# LeadFlow AI 0.2 — piloto controlado

## Antes de instalar
- Não registre seu número real na tela de cadastro convencional da Meta. Use o número de teste oficial. Faça backup do banco e do repositório; torne o repositório privado. Nunca publique CSVs de clientes nem .env.
- Este pacote mantém o CRM anterior e acrescenta recursos de teste. Não é uma versão pronta para operação autônoma em produção.

## 1. Banco existente
No Supabase, SQL Editor > New query: execute upgrade.sql (não exclua tabelas). Se o schema da versão anterior não estiver instalado, instale database.sql antes. Confira:
```sql
select id, name from public.companies where slug='grupo-kaza';
select company_id,ai_enabled,office_address from public.company_settings;
```
Copie o UUID da empresa para PILOT_COMPANY_ID. Verifique se ai_enabled está false. Associe o ID do número de teste:
```sql
insert into public.leadflow_channels(company_id,phone_number_id)
select id,'ID_DO_NUMERO_DE_TESTE' from public.companies where slug='grupo-kaza'
on conflict(company_id) do update set phone_number_id=excluded.phone_number_id;
```

## 2. GitHub
Extraia o ZIP. Preferencialmente use GitHub Desktop: clone o repositório existente, copie o conteúdo extraído sobre a pasta clonada (sem apagar .git), revise as alterações, Commit e Push. Alternativamente edite os arquivos existentes no site e crie os novos usando seus caminhos (por exemplo lib/policy.js). Não envie o ZIP fechado. Não inclua leads ou segredos. Arquivos novos: upgrade.sql, ATUALIZAR.md, lib/policy.js, test/policy.test.js. Arquivos alterados: api/data.js, api/whatsapp.js, lib/core.js, public/app.js, package.json, .env.example.

## 3. Vercel
Mantenha o projeto existente. Settings > Environment Variables: mantenha as variáveis anteriores e adicione GOOGLE_CALENDAR_ID, PILOT_COMPANY_ID, ADMIN_PHONE (DDI+DDD+número, só dígitos), TEST_PHONE_NUMBER_ID (ID Meta de teste), TEST_RECIPIENTS (telefones de teste autorizados, só dígitos, separados por vírgula), WHATSAPP_ACCESS_TOKEN (token de teste) e WHATSAPP_API_VERSION (versão da tela Meta, incluindo v). Não use o ID do número principal. Atualize WHATSAPP_VERIFY_TOKEN se exposto, e ajuste o token na Meta. Redeploy. O endpoint /api/whatsapp sem parâmetros deve responder 403; valide de novo na Meta se necessário.

## 4. Google Agenda
Habilite Google Calendar API no projeto Google Cloud existente. Compartilhe sua agenda com a conta de serviço, permissão de alterar eventos. Em configurações da agenda copie o ID. Use uma agenda de teste primeiro. No CRM, aprove um contato comercial fictício, abra Agenda e agende uma visita futura. Confira no Google Agenda e no CRM. Duração fixa 45 min, horário de Brasília 06–23. Se a gravação no Google falhar após reserva interna, o CRM mantém a reserva e pausa a IA; reconcilie manualmente antes de confirmar. A agenda não oferece horários automaticamente pelo WhatsApp nesta versão.

## 5. Privacidade e teste
Em Privacidade, cadastre seus números pessoais antes de qualquer uso real; o bloqueio descarta eventos futuros e apaga mensagens do CRM (não apaga do celular nem de backups). Desconhecidos só passam por triagem local simples e, se imobiliários, aparecem para revisão sem texto. A aprovação é manual; não há garantia de detectar todo contexto pessoal. Contato aprovado pode ter mensagens armazenadas, portanto não aprove contatos mistos. Eventos de histórico em massa são ignorados. Em CRM, marque um telefone fictício como Comercial autorizado e confirme autorização comercial; deixe controle IA. Em Privacidade ligue somente teste. Envie uma mensagem imobiliária do telefone de teste autorizado para o número Meta de teste; confirme resposta e histórico. Teste bloqueio, descadastro, pausa humana, visita e botão Desligar IA. Não use contatos reais. O envio está limitado por ID do número de teste e lista explícita de destinatários. O botão não cancela requisições já em trânsito.

## 6. Leads e empreendimentos
Importe leads_kaza_unicos.csv separadamente pelo painel, nunca pelo GitHub. Registros existentes são ignorados, novos ficam em revisão; notas e projetos são preservados até limites definidos. Revise leads_revisar.csv fora do sistema. Nenhum consentimento é presumido. Cadastre os produtos em Produtos com nome exato, diferenciais e abordagem aprovada; sugestões consultam correspondência exata. Drive sincroniza catálogo, não extrai conteúdo de PDFs. A lista Ligações exclui contatos com tentativa registrada e sete dias desde criação/última entrada; confira manualmente casos históricos. Follow-up mostra fila de revisão a partir de um dia sem resposta, não dispara nem executa a régua 1/3/7/15. Pós-visita: edite status e notas manualmente e mantenha controle humano até decidir retomar.

## 7. Pendências antes de produção
Coexistence elegível e autorizado; testes reais com credenciais; processamento confiável de eventos e concorrência; triagem de mensagens pessoais em contatos mistos; histórico seletivo; leitura validada dos documentos e envio de mídia; agendamento conversacional com confirmação; régua 1/3/7/15 persistente, templates Meta aprovados, consentimento e limites; lembretes e comandos administrativos; revisão de segurança multiempresa e LGPD. Nenhuma dessas funções está pronta para ativação autônoma em produção. Não migre o número real nesta etapa.
