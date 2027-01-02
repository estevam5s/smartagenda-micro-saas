// Conteúdo legal genérico e alinhado à LGPD (Lei 13.709/2018), reutilizado nas páginas
// /legal/termos, /legal/privacidade, /legal/cookies e /legal/lgpd.
export const APP_NAME = "SmartAgenda";
export const CONTACT_EMAIL = "contato@smartagenda.com.br";

export type LegalDoc = { title: string; updated: string; sections: { h: string; p: string[] }[] };

const updated = "8 de julho de 2026";

export const LEGAL: Record<string, LegalDoc> = {
  termos: {
    title: "Termos de Uso",
    updated,
    sections: [
      { h: "1. Aceitação", p: [`Ao criar uma conta ou utilizar o ${APP_NAME}, você concorda com estes Termos de Uso e com a nossa Política de Privacidade. Se não concordar, não utilize o serviço.`] },
      { h: "2. Descrição do serviço", p: [`O ${APP_NAME} é uma plataforma SaaS oferecida na modalidade de assinatura. O serviço é fornecido "no estado em que se encontra", com melhorias contínuas.`] },
      { h: "3. Conta e responsabilidades", p: ["Você é responsável por manter a confidencialidade das suas credenciais e por toda atividade realizada na sua conta.", "É vedado o uso do serviço para fins ilícitos, violação de direitos de terceiros ou tentativa de comprometer a segurança da plataforma."] },
      { h: "4. Planos, pagamento e reembolso", p: ["Assinaturas são cobradas de forma recorrente via Stripe. Você pode cancelar a qualquer momento; o acesso permanece até o fim do período pago.", "Reembolsos seguem a legislação aplicável e a política vigente de cada plano."] },
      { h: "5. Propriedade intelectual", p: [`Todo o software, marca e conteúdo do ${APP_NAME} são protegidos. Os dados que você insere permanecem seus.`] },
      { h: "6. Limitação de responsabilidade", p: ["Na máxima extensão permitida por lei, não nos responsabilizamos por danos indiretos decorrentes do uso ou da indisponibilidade do serviço."] },
      { h: "7. Alterações e contato", p: [`Podemos atualizar estes termos; mudanças relevantes serão comunicadas. Dúvidas: ${CONTACT_EMAIL}.`] },
    ],
  },
  privacidade: {
    title: "Política de Privacidade",
    updated,
    sections: [
      { h: "1. Controlador dos dados", p: [`O ${APP_NAME} é o controlador dos dados pessoais tratados na plataforma, nos termos da LGPD (Lei 13.709/2018).`] },
      { h: "2. Dados que coletamos", p: ["Dados de cadastro (nome, e-mail), dados de uso e dados necessários à prestação do serviço. Pagamentos são processados pela Stripe; não armazenamos dados completos de cartão."] },
      { h: "3. Finalidade e base legal", p: ["Tratamos dados para executar o contrato (prestação do serviço), cumprir obrigações legais e, com seu consentimento, para comunicações. Você pode revogar o consentimento a qualquer momento."] },
      { h: "4. Compartilhamento", p: ["Compartilhamos dados apenas com operadores essenciais (ex.: infraestrutura, pagamento) sob contrato e com medidas de segurança adequadas. Não vendemos seus dados."] },
      { h: "5. Segurança", p: ["Adotamos criptografia em trânsito (HTTPS/TLS), controle de acesso e isolamento por usuário (RLS). Nenhum sistema é 100% infalível, mas seguimos boas práticas de mercado."] },
      { h: "6. Seus direitos (LGPD)", p: ["Você pode confirmar a existência de tratamento, acessar, corrigir, anonimizar, portar ou eliminar seus dados, e revogar consentimento. Basta nos contatar."] },
      { h: "7. Retenção e contato", p: [`Mantemos os dados pelo tempo necessário às finalidades e obrigações legais. Encarregado/DPO: ${CONTACT_EMAIL}.`] },
    ],
  },
  cookies: {
    title: "Política de Cookies",
    updated,
    sections: [
      { h: "1. O que são cookies", p: ["Cookies são pequenos arquivos armazenados no seu dispositivo para lembrar preferências e viabilizar funcionalidades."] },
      { h: "2. Cookies que usamos", p: ["Essenciais: autenticação e segurança da sessão (necessários). Funcionais: preferências como tema. Analíticos: métricas agregadas de uso, quando aplicável."] },
      { h: "3. Gerenciamento", p: ["Você pode bloquear ou apagar cookies nas configurações do navegador. Cookies essenciais são necessários para o funcionamento do serviço."] },
      { h: "4. Consentimento", p: ["Cookies não essenciais só são usados mediante seu consentimento, que pode ser revisado a qualquer momento."] },
    ],
  },
  lgpd: {
    title: "LGPD — Conformidade",
    updated,
    sections: [
      { h: "Compromisso com a LGPD", p: [`O ${APP_NAME} está comprometido com a Lei Geral de Proteção de Dados (Lei 13.709/2018), tratando dados pessoais de forma transparente, segura e com base legal adequada.`] },
      { h: "Princípios aplicados", p: ["Finalidade, adequação, necessidade, transparência, segurança e prevenção — coletamos apenas o necessário e informamos claramente como os dados são usados."] },
      { h: "Direitos do titular", p: ["Garantimos acesso, correção, portabilidade, eliminação e revogação de consentimento, conforme o art. 18 da LGPD."] },
      { h: "Segurança e SSL", p: ["Todo o tráfego é protegido por SSL/TLS (HTTPS). Aplicamos controle de acesso, isolamento por usuário e boas práticas de segurança (OWASP)."] },
      { h: "Encarregado (DPO)", p: [`Para exercer seus direitos ou tirar dúvidas sobre proteção de dados, contate o Encarregado: ${CONTACT_EMAIL}.`] },
    ],
  },
};
