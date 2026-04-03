import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { VideoCallGateway } from './video-call.gateway';

@Module({
  imports: [JwtModule.register({})],
  providers: [VideoCallGateway],
})
export class VideoCallModule {}
