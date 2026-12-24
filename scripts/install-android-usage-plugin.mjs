import { copyFile, mkdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
const root=process.cwd();
const config=JSON.parse(await readFile(join(root,'capacitor.config.json'),'utf8'));
const appId=config.appId;
if (!appId || !appId.split('.').every(part => /^[A-Za-z][A-Za-z0-9_]*$/.test(part))) {
  throw new Error('Invalid Capacitor appId.');
}
const dir=join(root,'android','app','src','main','java',appId.replaceAll('.','/'));
await mkdir(dir,{recursive:true});
await copyFile(join(root,'android-template','UsageStatsPlugin.java'),join(dir,'UsageStatsPlugin.java'));
await writeFile(join(dir,'MainActivity.java'),`package ${appId};
import android.os.Bundle;
import com.getcapacitor.BridgeActivity;
public class MainActivity extends BridgeActivity {
 @Override public void onCreate(Bundle savedInstanceState) { registerPlugin(UsageStatsPlugin.class); super.onCreate(savedInstanceState); }
}
`);
const manifestPath=join(root,'android','app','src','main','AndroidManifest.xml');
let manifest=await readFile(manifestPath,'utf8');
if(!manifest.includes('android.permission.PACKAGE_USAGE_STATS')) {
 const manifestStart = manifest.indexOf('<manifest');
 const at = manifest.indexOf('>', manifestStart);
 if (manifestStart < 0 || at < 0) throw new Error('AndroidManifest.xml has no manifest root element.');
 manifest = manifest.slice(0, at + 1) + String.fromCharCode(10) + '    <uses-permission android:name="android.permission.PACKAGE_USAGE_STATS" />' + manifest.slice(at + 1);
 await writeFile(manifestPath,manifest);
}
console.log('Native UsageStats plugin installed.');
