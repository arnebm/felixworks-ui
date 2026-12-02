/** @type {import('stylelint').Config} */
export default {
    ignoreFiles: ['src/tokens/_css-variables.scss', 'src/tokens/_font-faces.scss', 'dist/**', 'storybook-static/**'],
    plugins: [
        '@stylistic/stylelint-plugin',
    ],
    extends: [
        'stylelint-config-standard-scss',
    ],
    overrides: [
        {
            files: ['*.scss', '**/*.scss'],
            extends: ['stylelint-config-standard-scss'],
        },
        {
            files: ['*.vue', '**/*.vue'],
            extends: [
                'stylelint-config-standard-scss',
                'stylelint-config-standard-vue/scss',
            ],
        },
    ],
    rules: {
        'selector-class-pattern': [
            '^[a-z0-9-]+$',
            {
                message: 'Use kebab-case for class selectors',
                severity: 'warning',
            },
        ],
        'block-no-empty': [
            [],
            {
                severity: 'warning',
            },
        ],
        'no-invalid-position-declaration': null,
        'media-feature-range-notation': null,
        'no-descending-specificity': null,
        '@stylistic/block-opening-brace-space-before': 'always',
        'no-empty-source': null,
    },
}
