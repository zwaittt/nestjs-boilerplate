import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as sgMail from '@sendgrid/mail';
import { PixLogger } from '@pixocial/nestjs-shared';
import { GlobalConfig } from '@/config/configuration';

@Injectable()
export class EmailService {
  constructor(private readonly configService: ConfigService<GlobalConfig, true>) {
    const { apiKey } = configService.get('mail', { infer: true });
    sgMail.setApiKey(apiKey);
  }

  async send(templateId: string, to: string[], data: Record<string, string | number>) {
    PixLogger.log({ message: 'Send mail.', templateId, to, data });
    const { from } = this.configService.get('mail', { infer: true });
    const response = await sgMail.send({
      from,
      to,
      templateId,
      dynamicTemplateData: data,
    });
    PixLogger.log({ message: 'Send mail success.', response, templateId, to, data });
    return response;
  }
}
