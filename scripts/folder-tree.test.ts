import assert from 'node:assert/strict';
import test from 'node:test';
import { buildFolderTree, flattenFolderTree } from '../webapp/src/lib/folder-tree';

const folder = (id: string, name: string) => ({ id, name, decName: name } as any);

test('builds nested paths only when an exact parent exists', () => {
  const tree = buildFolderTree([
    folder('child', 'Work/Email'),
    folder('root', 'Work'),
    folder('orphan', 'Missing/Child'),
  ]);
  assert.equal(tree.length, 2);
  assert.equal(tree[0].folder.id, 'root');
  assert.equal(tree[0].children[0].folder.id, 'child');
  assert.equal(tree[0].children[0].label, 'Email');
  assert.equal(tree[1].folder.id, 'orphan');
  assert.equal(tree[1].label, 'Missing/Child');
});

test('preserves duplicate folder names and ids', () => {
  const tree = buildFolderTree([
    folder('one', 'Shared'),
    folder('two', 'Shared'),
    folder('child', 'Shared/Child'),
  ]);
  const rows = flattenFolderTree(tree, new Set());
  assert.equal(rows.length, 3);
  assert.equal(rows.filter((row) => row.folder.id === 'one' || row.folder.id === 'two').length, 2);
});

test('collapsed folders hide descendants but not sibling roots', () => {
  const tree = buildFolderTree([
    folder('root', 'Work'),
    folder('child', 'Work/Email'),
    folder('grandchild', 'Work/Email/Archive'),
    folder('other', 'Personal'),
  ]);
  const rows = flattenFolderTree(tree, new Set(['root']));
  assert.deepEqual(rows.map((row) => row.folder.id), ['root', 'other']);
});
