const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const root = path.join(__dirname, '..');
const sources = ['Constants.gs', 'salesQuotationSchema.gs', 'setupOperationSheets.gs', 'syncAppResources.gs']
    .map(file => fs.readFileSync(path.join(root, 'GAS', file), 'utf8'));
const { schemas, resources } = vm.runInNewContext(sources.join('\n') + `
    initAppResourcesCodeConfig();
    ({ schemas: setup_getOperationSchemas(), resources: APP_RESOURCES_CODE_CONFIG });
`);
const names = ['SalesRequests', 'SalesRequestItems', 'SalesQuotations', 'SalesQuotationItems'];
for (const name of names) {
    const matches = schemas.filter(schema => schema.resourceName === name);
    const configs = resources.filter(resource => resource.Name === name);
    assert.equal(matches.length, 1, name);
    assert.equal(configs.length, 1, name);
    const [schema] = matches;
    const [config] = configs;
    assert.equal(schema.headers[0], 'Code', name);
    assert.equal(JSON.stringify(schema.headers.slice(-5)), JSON.stringify(['CreatedAt', 'UpdatedAt', 'Revision', 'CreatedBy', 'UpdatedBy']));
    assert.equal(schema.headers.length, new Set(schema.headers).size, name);
    assert.equal(JSON.stringify(schema.defaults), config.DefaultValues, name);
    assert.ok(config.RequiredHeaders.split(',').every(header => schema.headers.includes(header)), name);
    assert.ok(JSON.parse(config.UIFields).every(field => schema.headers.includes(field.header)), name);
    for (const [field, relatedResource] of Object.entries(JSON.parse(config.Relations))) {
        assert.ok(schema.headers.includes(field), field);
        assert.ok(resources.some(resource => resource.Name === relatedResource), relatedResource);
    }
    assert.equal(config.IsActive, 'FALSE', name);
    assert.equal(config.Menu, '[]', name);
}
console.log('Verified all four Sales quotation setup and resource definitions.');
