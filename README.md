# Techcall

Aplicativo de chamados em React Native com Expo SDK 54 e Firebase.

## Executar no Android

1. Instale as dependências com `npm ci`.
2. Inicie com `npm run start:clear`.
3. Conecte computador e celular à mesma rede e leia o QR code com Expo Go compatível com SDK 54.
4. Se o Expo Go informar incompatibilidade, obtenha a versão correspondente em https://expo.dev/go?sdkVersion=54&platform=android&device=true.
5. Se a rede bloquear a comunicação, `npm run start:tunnel` oferece uma alternativa. Depende do serviço ngrok; o teste de túnel nesta revisão falhou com `remote gone away`.

## Firebase: pendência de acesso

Na revisão de 30/09/2026, uma leitura sem autenticação na coleção de chamados do aluno configurado retornou HTTP 403, `Missing or insufficient permissions`. O aplicativo atual não possui login. A configuração local aponta para `techcall-cti`.

O proprietário do Firebase precisa confirmar qual autenticação e quais regras são esperadas. Não publique regras que liberem todo o banco. O código do aluno identifica o caminho dos documentos, mas não autentica o usuário. As credenciais/configuração e o identificador do aluno que já estavam no projeto foram preservados.

Esse bloqueio afeta os dados depois que o aplicativo abre. Ele não comprova a causa da tela genérica de erro do Expo Go, que ainda exige teste no aparelho ou o log detalhado.

## Correções

- Atualização compatível do Expo SDK 54 e dependências.
- Erros de banco visíveis, opção de repetir leitura e limite de espera nas leituras.
- Tratamento de falhas e permissões da câmera/localização; seleção de fotos pelo seletor do sistema.
- Endereço usa coordenadas quando a consulta de endereço falha.
- Fotos novas compactadas em JPEG e armazenadas como data URI, com limite de 700.000 caracteres para manter margem abaixo do limite de documento do Firestore. Esta solução é voltada ao projeto pequeno; listas grandes devem migrar fotos para armazenamento de objetos.
- Fotos antigas baseadas em caminhos locais não são recuperáveis em outro aparelho.
- Bloqueio de envio repetido, descrição sem espaços vazios, retorno correto à lista e margens para a barra de navegação do Android.

## Verificações

- `npm run typecheck`
- `npm test` (erros, timeout e limites das fotos; processamento nativo simulado)
- `npx expo-doctor`

A auditoria após as atualizações compatíveis ainda apontou 17 alertas em dependências transitivas (11 moderados e 6 altos). Parte das soluções sugeridas exige migração principal do Expo ou alteração incompatível do Firebase; não foi aplicado `npm audit fix --force`.

Câmera, GPS, aparência no Android e confirmação de escrita no Firebase precisam ser validados no aparelho com o acesso ao banco regularizado. Escritas não recebem timeout artificial: o Firestore pode mantê-las pendentes sem rede e confirmá-las após reconexão.
