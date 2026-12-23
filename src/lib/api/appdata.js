var fs = require('fs'),
  path = require('path');

function ensureDirectory(directory) {
  var parent = path.dirname(directory);

  if (fs.existsSync(directory)) {
    if (!fs.statSync(directory).isDirectory()) {
      throw new Error('Expected a directory at ' + directory);
    }
    return;
  }
  if (parent !== directory) {
    ensureDirectory(parent);
  }
  fs.mkdirSync(directory);
}

function copyIfMissing(source, destination) {
  if (fs.existsSync(destination) || !fs.existsSync(source)) {
    return;
  }
  ensureDirectory(path.dirname(destination));
  fs.writeFileSync(destination, fs.readFileSync(source));
}

exports.getApplicationDirectory = function() {
  if (!process.env.APPDATA) {
    throw new Error('APPDATA is not defined; cannot locate the Ignatius Web Server data folder.');
  }
  return path.join(process.env.APPDATA, 'Ignatius');
};

exports.migrateLegacyServerFile = function(destination) {
  if (process.platform !== 'win32' || !process.env.APPDATA) {
    return;
  }
  copyIfMissing(
    path.join(process.env.APPDATA, 'Fenix', 'servers.fnx'),
    destination
  );
};

exports.migrateLegacyLogs = function(destinationDirectory) {
  var legacyDirectory, files;

  if (process.platform !== 'win32' || !process.env.APPDATA) {
    return;
  }
  legacyDirectory = path.join(process.env.APPDATA, 'Fenix', 'logs');
  if (!fs.existsSync(legacyDirectory)) {
    return;
  }
  ensureDirectory(destinationDirectory);
  files = fs.readdirSync(legacyDirectory);
  files.forEach(function(file) {
    var source = path.join(legacyDirectory, file);
    if (/\.log$/i.test(file) && fs.statSync(source).isFile()) {
      copyIfMissing(source, path.join(destinationDirectory, file));
    }
  });
};
