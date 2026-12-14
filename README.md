# Vade Mecum Aberto

Coleção independente de legislação brasileira para leitura, estudo e reutilização. A primeira edição seleciona onze normas federais, estaduais e municipais. O leitor é estático: não exige contas, banco de dados nem acesso à plataforma da academia.

## Uso e cópia
- Acesse o site pelo GitHub Pages, quando habilitado, ou execute `python -m http.server 8080` nesta pasta e abra <http://localhost:8080>.
- Faça um fork para manter sua edição. Em **Settings → Pages**, selecione **Deploy from a branch**, branch **main**, pasta **/(root)**.
- Os favoritos e o tema são locais ao navegador. Use Exportar e Importar para transferir a coleção.
- A busca por número ou trecho é feita dentro da norma selecionada. Cada artigo tem um endereço compartilhável.

## Atualização e transparência
A edição é de 14/12/2026. A data de edição não substitui a data de consulta de cada norma. Em `dados/catalogo.json`, o recorte indica artigos ou grupos revistos nesta edição. O acervo não declara ter auditado integralmente cada norma. Sempre confronte com as fontes oficiais antes de aplicar uma regra.

Para atualizar uma norma, compare o dispositivo com a fonte oficial e confirme vetos, revogações, redações históricas e data de vigência. Altere os dados de forma revisável; escreva notas separadas, sem substituir interpretações judiciais pelo texto da lei. Atualize o catálogo, registre a mudança no histórico e rode `node --test` antes de publicar.

## Direitos
O código deste repositório usa a licença MIT. A licença não se aplica aos textos de atos oficiais (art. 8º, IV, da [Lei nº 9.610/1998](https://planalto.gov.br/ccivil_03/leis/l9610.htm)). As notas editoriais originais deste projeto são oferecidas nos mesmos termos da licença MIT. Nenhum material privado de alunos integra este repositório.