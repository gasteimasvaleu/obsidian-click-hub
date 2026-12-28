/** "A Criação de Adão" -> "a-criacao-de-adao": how the pictures of the games are named. */
export const slug = (text: string) =>
  text.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
