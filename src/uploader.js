import fs from 'fs';
import path from 'path';
import Bottleneck from 'bottleneck';
import pRetry from 'p-retry';
import { scanDirectory } from './scanner.js';
import { AnythingLLMClient, describeError } from './client.js';

export async function run(targetDir, targetWorkspace, config) {
  const client = new AnythingLLMClient(config);
  await client.testConnection();

  const files = await scanDirectory(targetDir, config);

  if (files.length === 0) {
    console.log('no matching files found');
    return;
  }

  const limiter = new Bottleneck({ minTime: 1000 / config.requestsPerSecond });
  const uploadedLocations = [];
  let folderName = null;
  let failedCount = 0;

  if (config.disableCustomFolder)
  {
    console.log(`uploading ${files.length} files to folder "custom-documents"`);
  } else {
    console.warn(`There's an issue in AnythingLLM's "moveProcessedDocsToFolder" function, therefore you should keep disableCustomFolder set to "true" and manually organize the files using AnythingLLM's GUI.`)
    folderName = path.basename(targetDir);
    await client.createFolder(folderName);
    console.log(`uploading ${files.length} files to folder "${folderName}"`);
  }

  const jobs = files.map((file, i) =>
    limiter.schedule(() => uploadOne(client, file, folderName, config, i + 1, files.length))
  );

  const results = await Promise.allSettled(jobs);

  for (const result of results) {
    if (result.status === 'fulfilled' && result.value) {
      uploadedLocations.push(result.value);
    } else if (result.status === 'rejected') {
      failedCount += 1;
    }
  }

  console.log(`uploaded ${uploadedLocations.length} files, ${failedCount} failed`);

  if (uploadedLocations.length === 0) return;

  if (targetWorkspace){
    console.log(`finding requested workspace "${targetWorkspace}"`);
    let workspace, existed;
    [workspace, existed] = await client.getOrCreateWorkspace(targetWorkspace);
    console.log(`adding documents to ${existed?"existing":"newly created"} workspace "${targetWorkspace}"`);
    await client.addToWorkspace(workspace.slug, uploadedLocations);
    console.log('workspace embeddings updated');
  }
}

async function uploadOne(client, file, folderName, config, index, total) {
  return pRetry(
    async () => {
      console.log(`[${index}/${total}] uploading ${file.name}`);

      let response;
      try {
        if (folderName)
          response = await client.uploadToFolder(file.path, file.name, folderName);
        else
          response = await client.upload(file.path, file.name);
      } catch (err) {
        throw new Error(describeError(err));
      }

      const location = response.documents?.[0]?.location;

      if (config.markDoneFiles) {
        fs.renameSync(file.path, file.path + config.doneSuffix);
      }

      return location;
    },
    {
      retries: config.maxRetries,
      minTimeout: config.retryDelayMs,
      onFailedAttempt: (err) => {
        console.log(`[${index}/${total}] ${file.name} attempt ${err.attemptNumber} failed: ${err.message}`);
      }
    }
  ).catch((err) => {
    console.log(`[${index}/${total}] gave up on ${file.name}: ${err.message}`);
    throw err;
  });
}
