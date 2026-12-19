// Register undo before mutating. A broken undo must not hide the original error or
// prevent unrelated cleanup. Never throw out of a finally while unwinding a draw.
import type * as THREE from 'three';

export type Defer = (undo: () => void) => void;

export function during<T>(body: (defer: Defer) => T): T {
  const stack: (() => void)[] = [];
  let failed = false, first: unknown;
  let result!: T;
  try { result = body(undo => { stack.push(undo); }); }
  catch (error) { failed = true; first = error; }
  while (stack.length) {
    try { stack.pop()!(); }
    catch (error) { if (!failed) { failed = true; first = error; } }
  }
  if (failed) throw first;
  return result;
}

// Backstop for helpers which normally return an undo, but may throw partway through
// their traversal. The drawer owns its objects; do not clone, reparent or reorder them.
export function protect(group: THREE.Object3D, defer: Defer): void {
  group.traverse(o => {
    const visible = o.visible;
    defer(() => { if (o.visible !== visible) o.visible = visible; });
    const mesh = o as THREE.Mesh;
    if (mesh.isMesh) {
      const material = mesh.material;
      defer(() => { if (mesh.material !== material) mesh.material = material; });
    }
  });
}

export function attach(group: THREE.Object3D, child: THREE.Object3D, defer: Defer): void {
  if (child.parent) throw new Error('A temporary room drawable was already attached');
  defer(() => { if (child.parent === group) group.remove(child); });
  group.add(child);
}
