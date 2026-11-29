# Aumentar limite de upload dos Materiais para 50MB

Na tela de cadastro de Materiais (painel admin), o campo "Arquivo" passa a aceitar arquivos de até 50MB, e o texto "Máximo: 20MB" passa a mostrar "Máximo: 50MB".

## Detalhes técnicos
- `src/pages/admin/plataforma/MaterialsManager.tsx`: `maxSizeMB={20}` → `maxSizeMB={50}` no `MediaUploader` (bucket `plataforma`).
- Conferir no banco o `file_size_limit` do bucket `plataforma`; se for menor que 50MB, ajustar para 50MB com a ferramenta de bucket (sem afetar os outros limites do app).
