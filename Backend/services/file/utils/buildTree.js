
//map = {
// id:{
// file,
// children
//}
//}
export const buildTree = (files = []) => {
    const map = {};
    const tree = [];

    files.forEach(file => {
        const obj = typeof file.toObject === 'function' ? file.toObject() : file;
        const id = obj._id.toString();
        map[id] = {
            ...obj,
            children: []
        };
    });

    files.forEach(file => {
        const obj = typeof file.toObject === 'function' ? file.toObject() : file;
        const id = obj._id.toString();
        if (obj.parentId) {
            const parent = map[obj.parentId.toString()];
            if (parent) {
                parent.children.push(map[id]);
            } else {
                tree.push(map[id]);
            }
        } else {
            tree.push(map[id]);
        }
    });

    return tree;
};