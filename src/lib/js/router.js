var ROUTER = new Router();

var initServer = function(server){
  if (!server.initialized){
    server.on('initialized',function(){
      if (!document.getElementById(server.id)){
        UI.server.display(server,function(){
          UI.loader.hide();
        });
      }
    });
    server.on('error',function(e){
      console.dir(e);
      UI.notify({
        title: server.name,
        msg: (e.message|| 'Unknown Error')+' (Code: '+e.code.toString()+')'
      });
    });
    server.off('startfailure').on('startfailure',function(code){
      if (server.assistingstart){
        return;
      }
      if (ROUTER.loading){
        alert('Could not start '+server.name+'. The user account has insufficient privileges to run a server on port '+server.port.toString());
        return;
      }
      server.assistingstart = confirm('Insufficient user privileges.\nCannot run the server on port '+server.port.toString()+'.\n\nSome systems require elevated permissions (sudo/admin) to run servers on certain ports. Would you like Ignatius Web Server to automatically find and use a supported port to start the server on?');
      if (server.assistingstart){
        server.once('start',function(){
          server.assistingstart = false;
        });
        ROUTER.getAvailablePort(function(port){
          server.port = port;
          UI.server.update(server.id);
          UI.server.unmask();
          server.start();
        },1025);
      } else {
        UI.server.unmask();
      }
    });
    server.on('screencapture',function(server){
      UI.server.setThumbnail(server.id,server.screenshot);
    });
    server.on('share',function(){
      UI.server.share(server);
      !server.supressnotices && UI.notify({
        title: server.name,
        text: 'Publicy sharing server at '+server.publicUrl
      });
      global.track.event('Web Server','share','Shared Web Server').send();
    });
    server.on('unshare',function(){
      UI.server.unshare(server);
      !server.supressnotices && UI.notify({
        title: server.name,
        text: 'Stopped sharing server publicly'
      });
    });
    server.on('start',function(){
      if (server.running){
        UI.server.start(server.id);
        // Capture the initial screenshot.
        server.captureScreen();
        UI.server.unmask(server.id);
        !server.supressnotices && UI.notify({
          title: server.name,
          text: 'Started on port '+server.port.toString()
        });
      }
    });
    server.on('stop',function(){
      if (!server.running){
        UI.server.stop(server.id);
        UI.server.unmask(server.id);
        !server.supressnotices && UI.notify({
          title: server.name,
          text: 'Stopped'
        });
      }
    });
    server.on('filecreated',function(obj){
      if (!obj.server.running){
        return;
      }
      // The main index page was created, so recreate the screenshot
      if (obj.filename.replace(obj.server.path,'').replace('/','') === 'index.html'){
        setTimeout(function(){
          obj.server.captureScreen();
        },1000);
      }
    });
    server.on('filechanged',function(obj){
      if (!obj.server.running){
        return;
      }
      // The main index page was modified, so recreate the screenshot
      if (obj.filename.replace(obj.server.path,'').replace('/','') === 'index.html'){
        setTimeout(function(){
          obj.server.captureScreen();
        },1000);
      }
    });
    server.on('fileremoved',function(obj){
      if (!obj.server.running){
        return;
      }
      // The main index page was removed, so recreate the screenshot (it will show an error)
      if (obj.filename.replace(obj.server.path,'').replace('/','') === 'index.html'){
        setTimeout(function(){
          obj.server.captureScreen();
        },1000);
      }
    });
    global.track.event('Web Server','create','Created Web Server').send();
  } else {
    UI.server.display(server,function(){
      UI.loader.hide();
    });
  }
};

ROUTER.on('createserver',function(server){
  UI.loader.show('Configuring the new server.');
  initServer(server);
});

ROUTER.on('deleteserver',function(server){
  $('#'+server.id).addClass('bounceOut');
  setTimeout(function(){
    $('#'+server.id).remove();
    UI.notify({
      title: server.name,
      text: 'Server Deleted'
    });
    if (Object.keys(ROUTER.servers).length === 0){
      $('body').removeClass('hasservers');
    }
  },1000);
  global.track.event('Web Server','delete','Deleted Web Server').send();
});

ROUTER.on('loadserver',function(server){
  initServer(server);
});

function showUpdatePrompt(version,releaseUrl){
  if (!document.body){
    throw new Error('Main window document is not ready.');
  }

  var existing = document.getElementById('ignatius-update-prompt');
  if (existing && existing.parentNode){
    existing.parentNode.removeChild(existing);
  }

  var overlay = document.createElement('div');
  overlay.id = 'ignatius-update-prompt';
  overlay.setAttribute('role','dialog');
  overlay.setAttribute('aria-modal','true');
  overlay.style.cssText = 'position:fixed;top:0;right:0;bottom:0;left:0;z-index:10000;display:flex;align-items:center;justify-content:center;background:rgba(0,0,0,.75);font-family:Arial,sans-serif;';

  var panel = document.createElement('div');
  panel.style.cssText = 'box-sizing:border-box;width:420px;max-width:calc(100% - 32px);padding:24px;background:#222;border:1px solid #444;border-top:4px solid #2e7dc5;border-radius:4px;color:#eee;box-shadow:0 8px 28px rgba(0,0,0,.6);';

  var heading = document.createElement('h2');
  heading.textContent = 'Update available';
  heading.style.cssText = 'margin:0 0 12px;font-size:20px;font-weight:400;';

  var message = document.createElement('p');
  message.textContent = 'Ignatius Web Server '+version+' is available.';
  message.style.cssText = 'margin:0 0 22px;line-height:1.5;color:#ccc;';

  var actions = document.createElement('div');
  actions.style.cssText = 'display:flex;justify-content:flex-end;';

  var later = document.createElement('button');
  later.type = 'button';
  later.textContent = 'Not now';
  later.style.cssText = 'padding:8px 14px;background:#333;border:1px solid #555;border-radius:3px;color:#eee;cursor:pointer;';

  var release = document.createElement('button');
  release.type = 'button';
  release.textContent = 'View release on GitHub';
  release.style.cssText = 'margin-left:10px;padding:8px 14px;background:#2e7dc5;border:1px solid #438ed0;border-radius:3px;color:#fff;cursor:pointer;';

  function closePrompt(){
    if (overlay.parentNode){
      overlay.parentNode.removeChild(overlay);
    }
  }

  later.addEventListener('click',closePrompt);
  release.addEventListener('click',function(){
    closePrompt();
    require('nw.gui').Shell.openExternal(releaseUrl);
  });
  actions.appendChild(later);
  actions.appendChild(release);
  panel.appendChild(heading);
  panel.appendChild(message);
  panel.appendChild(actions);
  overlay.appendChild(panel);
  document.body.appendChild(overlay);
  release.focus();
}

ROUTER.on('loadcomplete',function(){
  var requestFinished = false;
  var finishUpdateCheck = function(error,response,body){
    if (requestFinished){
      return;
    }
    requestFinished = true;

    var releaseTag = null;
    var downloadUrl = null;
    if (error){
      console.warn('Unable to check Ignatius Web Server releases:',error.message);
    } else if (response && response.statusCode === 200){
      try {
        var releases = JSON.parse(body || '[]');
        var semver = require('semver');
        var appPath = require('path').dirname(process.execPath);
        var packagePath = require('path').join(appPath,'package.json');
        var currentVersion = JSON.parse(
          require('fs').readFileSync(packagePath,'utf8')
        ).version;
        var latestRelease = null;
        var latestVersion = null;
        if (semver.valid(currentVersion)){
          (releases || []).forEach(function(release){
            if (!release || !release.tag_name || release.draft || release.prerelease){
              return;
            }
            var version = release.tag_name.replace(/^v/i,'').trim();
            if (/^\d+\.\d+$/.test(version)){
              version += '.0';
            }
            if (semver.valid(version) &&
                (!latestVersion || semver.gt(version,latestVersion))){
              latestRelease = release;
              latestVersion = version;
            }
          });
        }
        if (latestRelease && semver.gt(latestVersion,currentVersion)){
          releaseTag = latestRelease.tag_name;
          downloadUrl = latestRelease.html_url;
          if (!downloadUrl){
            downloadUrl = 'https://github.com/HarEllis/IgnatiusWebServer/releases';
          }
        }
      } catch (e){
        console.warn('Unable to read Ignatius Web Server releases:',e.message);
      }
    } else if (!response || response.statusCode !== 404){
      console.warn('Unable to check Ignatius Web Server releases: HTTP '+
        (response ? response.statusCode : 'no response'));
    }

    localStorage.setItem('updateavailable',releaseTag ? 'true' : 'false');
    setTimeout(function(){
      if (releaseTag){
        try {
          UI.updateAvailable();
          UI.notify({
            title: 'Update Available',
            text: 'Version '+releaseTag+' is available.'
          });
        } catch (e){
          console.warn('Unable to update the in-app notice:',e.message);
        }
        setTimeout(function(){
          try {
            showUpdatePrompt(releaseTag,downloadUrl);
          } catch (e){
            console.error('Unable to show update prompt:',e.stack||e.message);
            require('nw.gui').Shell.openExternal(downloadUrl);
          }
        },500);
      }
      try {
        global.windows.main.emit('ready');
      } catch (e){
        console.error('Unable to finish main-window startup:',e.stack||e.message);
        global.windows.main.show();
        global.windows.main.focus();
      }
    },1500);
  };

  try {
    var releaseRequest = new XMLHttpRequest();
    releaseRequest.open(
      'GET',
      'https://api.github.com/repos/HarEllis/IgnatiusWebServer/releases?per_page=100',
      true
    );
    releaseRequest.setRequestHeader('accept','application/vnd.github+json');
    releaseRequest.timeout = 8000;
    releaseRequest.onload = function(){
      finishUpdateCheck(null,{statusCode:releaseRequest.status},releaseRequest.responseText);
    };
    releaseRequest.onerror = function(){
      finishUpdateCheck(new Error('Network error while contacting GitHub.'));
    };
    releaseRequest.ontimeout = function(){
      finishUpdateCheck(new Error('Timed out while contacting GitHub.'));
    };
    releaseRequest.send();
  } catch (e){
    finishUpdateCheck(e);
  }
});

ROUTER.load();
