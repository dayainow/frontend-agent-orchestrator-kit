module.exports = function (plop) {
  plop.setGenerator('component', {
    description: '스탠다드 리액트 컴포넌트를 생성합니다 (컴포넌트, 테스트, 스토리북)',
    prompts: [
      {
        type: 'input',
        name: 'name',
        message: '컴포넌트 이름을 입력하세요 (PascalCase 추천):',
      },
      {
        type: 'input',
        name: 'path',
        message: '컴포넌트가 생성될 경로를 입력하세요 (예: src/components):',
        default: 'src/components',
      },
    ],
    actions: [
      {
        type: 'add',
        path: '{{path}}/{{pascalCase name}}/{{pascalCase name}}.tsx',
        templateFile: 'templates/component.tsx.hbs',
      },
      {
        type: 'add',
        path: '{{path}}/{{pascalCase name}}/{{pascalCase name}}.test.tsx',
        templateFile: 'templates/component.test.tsx.hbs',
      },
      {
        type: 'add',
        path: '{{path}}/{{pascalCase name}}/{{pascalCase name}}.stories.tsx',
        templateFile: 'templates/component.stories.tsx.hbs',
      },
      {
        type: 'add',
        path: '{{path}}/{{pascalCase name}}/index.ts',
        templateFile: 'templates/index.ts.hbs',
      },
    ],
  });
};
