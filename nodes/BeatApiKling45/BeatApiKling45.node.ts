import crypto from 'node:crypto';
import type { IDataObject, IExecuteFunctions, INodeExecutionData, INodeType, INodeTypeDescription } from 'n8n-workflow';

const DEFAULT_MODEL = 'kling-v4.5-preview';
const DRAFT_TASK_ID_RE = /^task_[0-9A-Za-z]{32}$/;

export class BeatApiKling45 implements INodeType {
  description: INodeTypeDescription = {
    displayName: 'BeatAPI Kling 4.5 Preview',
    name: 'beatApiKling45',
    icon: 'file:beatapi.svg',
    group: ['transform'],
    version: 1,
    subtitle: '={{$parameter["operation"]}}',
    description:
      'Generate 4–45s 1080p videos with synced stereo audio, first & last frames, and 480p Draft Mode to 1080p Final promotion via BeatAPI Kling 4.5 Preview.',
    defaults: { name: 'BeatAPI Kling 4.5 Preview' },
    inputs: ['main'],
    outputs: ['main'],
    credentials: [{ name: 'beatApiApi', required: true }],
    properties: [
      {
        displayName: 'Operation',
        name: 'operation',
        type: 'options',
        noDataExpression: true,
        options: [
          { name: 'Generate Video', value: 'generate', action: 'Generate video with Kling 4.5 Preview' },
          { name: 'Promote Draft to 1080p', value: 'finalizeDraft', action: 'Promote a 480p draft to a 1080p final' },
          { name: 'Get Task Result', value: 'getTask', action: 'Get BeatAPI task result' },
        ],
        default: 'generate',
      },
      {
        displayName: 'Model ID',
        name: 'model',
        type: 'string',
        default: DEFAULT_MODEL,
        displayOptions: { show: { operation: ['generate'] } },
        description: 'Live BeatAPI model ID (default: kling-v4.5-preview; legacy options: kling-v4, kling-v4-flash).',
      },
      {
        displayName: 'Prompt',
        name: 'prompt',
        type: 'string',
        typeOptions: { rows: 4 },
        default: '',
        required: true,
        displayOptions: { show: { operation: ['generate'] } },
        description: 'Scene, camera motion, lighting, and sound description (1–5,000 characters).',
      },
      {
        displayName: 'Draft Mode (480p)',
        name: 'draft',
        type: 'boolean',
        default: false,
        displayOptions: { show: { operation: ['generate'] } },
        description:
          'Generate a faster 480p draft ($0.049/sec; $0.392 per 8s) promotable to 1080p within 7 days via Promote Draft to 1080p.',
      },
      {
        displayName: 'Resolution',
        name: 'resolution',
        type: 'options',
        options: [
          { name: '1080p ($0.1576/sec)', value: '1080p' },
          { name: '480p Draft ($0.049/sec · requires Draft Mode)', value: '480p' },
          { name: '720p (Legacy kling-v4 / kling-v4-flash only)', value: '720p' },
        ],
        default: '1080p',
        displayOptions: { show: { operation: ['generate'] } },
      },
      {
        displayName: 'Aspect Ratio',
        name: 'aspectRatio',
        type: 'options',
        options: [
          { name: '16:9', value: '16:9' },
          { name: '9:16', value: '9:16' },
          { name: '1:1', value: '1:1' },
          { name: '4:3', value: '4:3' },
          { name: '3:4', value: '3:4' },
          { name: '21:9', value: '21:9' },
        ],
        default: '16:9',
        displayOptions: { show: { operation: ['generate'] } },
      },
      {
        displayName: 'Duration (Seconds)',
        name: 'duration',
        type: 'number',
        typeOptions: { minValue: 4, maxValue: 45 },
        default: 5,
        displayOptions: { show: { operation: ['generate'] } },
        description: 'Whole output seconds (4–45s for Kling 4.5 Preview).',
      },
      {
        displayName: 'Generate Synced Stereo Audio',
        name: 'generateAudio',
        type: 'boolean',
        default: true,
        displayOptions: { show: { operation: ['generate'] } },
        description: 'Included at no extra cost on Kling 4.5 Preview.',
      },
      {
        displayName: 'First Frame URL (Optional)',
        name: 'firstFrameUrl',
        type: 'string',
        default: '',
        displayOptions: { show: { operation: ['generate'] } },
        description: 'Public HTTPS URL of the opening frame (images[0]).',
      },
      {
        displayName: 'Last Frame URL (Optional)',
        name: 'lastFrameUrl',
        type: 'string',
        default: '',
        displayOptions: { show: { operation: ['generate'] } },
        description: 'Optional public HTTPS URL of the closing frame (images[1]; requires First Frame URL).',
      },
      {
        displayName: 'Draft Task ID',
        name: 'draftTaskId',
        type: 'string',
        default: '',
        required: true,
        displayOptions: { show: { operation: ['finalizeDraft'] } },
        description: 'Finished 480p draft task ID (task_ followed by 32 alphanumeric characters, ≤7 days old).',
      },
      {
        displayName: 'Callback URL (Optional)',
        name: 'callbackUrl',
        type: 'string',
        default: '',
        displayOptions: { show: { operation: ['generate', 'finalizeDraft'] } },
        description: 'Optional public HTTPS webhook URL to receive signed task.succeeded / task.failed events.',
      },
      {
        displayName: 'Task ID',
        name: 'taskId',
        type: 'string',
        default: '',
        required: true,
        displayOptions: { show: { operation: ['getTask'] } },
      },
      {
        displayName: 'Wait Until Completed',
        name: 'waitUntilDone',
        type: 'boolean',
        default: true,
      },
    ],
  };

  async execute(this: IExecuteFunctions): Promise<INodeExecutionData[][]> {
    const items = this.getInputData();
    const out: INodeExecutionData[] = [];
    const creds = await this.getCredentials('beatApiApi');
    const baseUrl = String(creds.baseUrl || 'https://api.beatapi.io').replace(/\/+$/, '');

    for (let i = 0; i < items.length; i++) {
      const op = this.getNodeParameter('operation', i) as string;
      const wait = this.getNodeParameter('waitUntilDone', i) as boolean;

      let taskId: string;
      let latest: IDataObject;

      if (op === 'getTask') {
        taskId = (this.getNodeParameter('taskId', i) as string).trim();
        const res = (await this.helpers.httpRequestWithAuthentication.call(this, 'beatApiApi', {
          method: 'GET',
          url: `${baseUrl}/v1/tasks/${encodeURIComponent(taskId)}`,
          json: true,
        })) as IDataObject;
        latest = (res.data as IDataObject) ?? res;
      } else if (op === 'finalizeDraft') {
        const draftTaskId = (this.getNodeParameter('draftTaskId', i) as string).trim();
        if (!DRAFT_TASK_ID_RE.test(draftTaskId)) {
          throw new Error('draftTaskId must match "task_" followed by 32 alphanumeric characters.');
        }
        const callbackUrl = (this.getNodeParameter('callbackUrl', i, '') as string).trim();
        const body: IDataObject = {
          model: DEFAULT_MODEL,
          draft_task_id: draftTaskId,
          resolution: '1080p',
          ...(callbackUrl ? { callback_url: callbackUrl } : {}),
        };
        const created = (await this.helpers.httpRequestWithAuthentication.call(this, 'beatApiApi', {
          method: 'POST',
          url: `${baseUrl}/v1/videos/tasks`,
          headers: { 'Idempotency-Key': crypto.randomUUID() },
          body,
          json: true,
        })) as IDataObject;
        latest = (created.data as IDataObject) ?? created;
        taskId = String(latest.id);
      } else {
        const model = ((this.getNodeParameter('model', i) as string) || DEFAULT_MODEL).trim();
        const prompt = this.getNodeParameter('prompt', i) as string;
        const draft = this.getNodeParameter('draft', i, false) as boolean;
        const requestedRes = this.getNodeParameter('resolution', i, '1080p') as string;
        const aspectRatio = this.getNodeParameter('aspectRatio', i, '16:9') as string;
        const duration = this.getNodeParameter('duration', i, 5) as number;
        const generateAudio = this.getNodeParameter('generateAudio', i, true) as boolean;
        const firstFrameUrl = (this.getNodeParameter('firstFrameUrl', i, '') as string).trim();
        const lastFrameUrl = (this.getNodeParameter('lastFrameUrl', i, '') as string).trim();
        const callbackUrl = (this.getNodeParameter('callbackUrl', i, '') as string).trim();

        const images: string[] = [];
        if (firstFrameUrl) {
          images.push(firstFrameUrl);
          if (lastFrameUrl) images.push(lastFrameUrl);
        }

        const body: IDataObject = {
          model,
          prompt,
          duration,
        };

        if (model === DEFAULT_MODEL) {
          if (draft) {
            body.draft = true;
            body.resolution = '480p';
          } else {
            if (requestedRes === '480p') {
              throw new Error('480p is only for Draft Mode on Kling 4.5 Preview: enable Draft Mode (480p).');
            }
            body.resolution = '1080p';
          }
          body.aspect_ratio = aspectRatio;
          body.generate_audio = generateAudio;
          if (images.length > 0) body.images = images;
        } else {
          body.resolution = requestedRes === '480p' ? '720p' : requestedRes;
          if (images.length > 0) {
            body.images = images;
          } else {
            body.aspect_ratio = aspectRatio;
          }
        }

        if (callbackUrl) body.callback_url = callbackUrl;

        const created = (await this.helpers.httpRequestWithAuthentication.call(this, 'beatApiApi', {
          method: 'POST',
          url: `${baseUrl}/v1/videos/tasks`,
          headers: { 'Idempotency-Key': crypto.randomUUID() },
          body,
          json: true,
        })) as IDataObject;
        latest = (created.data as IDataObject) ?? created;
        taskId = String(latest.id);
      }

      if (wait) {
        const deadline = Date.now() + 900_000;
        while (
          latest.status !== 'succeeded' &&
          latest.status !== 'failed' &&
          latest.status !== 'canceled' &&
          Date.now() < deadline
        ) {
          const waitSec = Math.max(4, Math.min(15, Number(latest.poll_after_seconds) || 8));
          await new Promise((r) => setTimeout(r, waitSec * 1000));
          const polled = (await this.helpers.httpRequestWithAuthentication.call(this, 'beatApiApi', {
            method: 'GET',
            url: `${baseUrl}/v1/tasks/${encodeURIComponent(taskId)}`,
            json: true,
          })) as IDataObject;
          latest = (polled.data as IDataObject) ?? polled;
        }
      }

      out.push({ json: latest, pairedItem: { item: i } });
    }

    return [out];
  }
}
