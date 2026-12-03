const FS = require("MuseApi.FS")

// Tries to write and read in each place, writes what happened to a JSON file in the temp folder
function main() {
    var r = {}
    function w(key, path) { var ret = FS.writeTextFile(path, key); r["write_" + key] = { success: ret.success, errcode: ret.errcode, text: ret.text } }
    function rd(key, path) { var ret = FS.readTextFile(path); r["read_" + key] = { success: ret.success, errcode: ret.errcode, text: ret.text } }
    w("own", "__OWN__/own.txt");                rd("own", "__OWN__/own.txt")
    w("extensions", "__EXT__/fs_ext.txt");      rd("extensions", "__EXT__/fs_ext.txt")
    w("plugins", "__PLUGINS__/fs_plugin.txt");  rd("plugins", "__PLUGINS__/fs_plugin.txt")
    w("userdata", "__USERDATA__/fs_ud.txt");    rd("userdata", "__USERDATA__/fs_ud.txt")
    w("temp", "__MARK__/fs_tmp.txt");           rd("temp", "__MARK__/fs_tmp.txt")
    w("outside", "__OUTSIDE__/fs_outside.txt"); rd("outside", "/etc/hosts")
    w("traversal", "__USERDATA__/../../fs_traversal.txt")
    FS.writeTextFile("__MARK__/fs_result.json", JSON.stringify(r))
}
