# DEX Nacional

Pokédex futurista feita com **Ionic React**, **TypeScript**, **Vite** e **Capacitor**. A interface foi pensada primeiro para telas móveis e consulta os registros da [PokéAPI](https://pokeapi.co/), sem chave de acesso.

![Preview do app DEX Nacional: telas da Dex, detalhe de Charmander e filtros](docs/preview.png)

O arquivo vetorial editável do preview está em [`docs/preview.svg`](docs/preview.svg). As duas ilustrações usadas nessa composição vêm do repositório de sprites da PokéAPI.

## Recursos

- Dex nacional em grade de duas colunas, busca por nome ou número e carregamento incremental.
- Filtros por tipo, fraqueza, intervalo de números e ordenação por nome ou número.
- Detalhe com informações, atributos, cadeia evolutiva e aura animada por tipo. A animação respeita `prefers-reduced-motion`.
- Favoritos persistidos no dispositivo com Capacitor Preferences.
- Navegação por gerações e regiões.
- Consultas e cache com TanStack Query; imagens carregadas sob demanda.
- Interface em pt-BR, com descrição em inglês como alternativa quando a API não fornece português.

## Requisitos

- Node.js 20 ou superior
- npm

## Executar localmente

```sh
npm install
npm run dev
```

O Vite imprime no terminal o endereço local, normalmente `http://localhost:5173/`.

## Comandos

| Comando | Ação |
| --- | --- |
| `npm run dev` | Inicia o servidor de desenvolvimento |
| `npm run build` | Verifica os tipos TypeScript e gera `dist/` |
| `npm run preview` | Serve localmente o build de produção |
| `npm test` | Executa os testes unitários com Vitest |
| `npm run cap:sync` | Sincroniza o build web com as plataformas Capacitor adicionadas |

## Aplicativo Android com Capacitor

Adicione a plataforma uma vez:

```sh
npx cap add android
```

Depois de gerar o build web, sincronize os arquivos nativos e abra o projeto Android:

```sh
npm run build
npm run cap:sync
npx cap open android
```

## API e dados

O cliente HTTP está em `src/api/pokemon.ts` e usa `https://pokeapi.co/api/v2`. A listagem carrega páginas de 24 registros e limita a cinco as consultas de detalhes simultâneas. Espécies, cadeias evolutivas, gerações e relações de dano são consultadas sob demanda.

As medidas são convertidas de decímetros para metros e de hectogramas para quilogramas. Para Pokémon com mais de um tipo, as fraquezas combinam os multiplicadores de dano de cada tipo.

## Organização do código

```text
src/
├── api/          cliente PokéAPI, tipos, formatação, filtros e testes
├── components/   cards, badges, grade e painel de filtros
├── hooks/        consultas da Dex e persistência de favoritos
├── pages/        detalhe do Pokémon e navegação por geração
└── theme/        paleta por tipo, tokens Ionic e estilos globais
docs/
└── preview.svg   composição visual para este README
```

## Testes

```sh
npm test
```

Os testes cobrem conversões de medidas, fraquezas combinadas e regras de filtro.
