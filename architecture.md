# Zuno System Architecture

This diagram illustrates the passive voice-to-ledger workflow and the core components of the Zuno backend system on AWS.

```mermaid
graph TD
    subgraph Client [Zuno Mobile App]
        VoiceInput[🎙️ Ambient Voice Input]
        UI[📱 React Native UI]
    end

    subgraph API [AWS API Gateway]
        Gateway[🌐 API Gateway]
    end

    subgraph Compute [AWS Lambda]
        IntentEngine[🧠 Intent Engine Lambda<br/>Python 3.12]
        ScoreEngine[📊 Zuno Score Engine Lambda<br/>Python 3.12]
        RecoveryAgent[📲 Udhaar Recovery Agent Lambda<br/>Python 3.12]
    end

    subgraph AI [AWS AI/ML Services]
        Transcribe[🎙️ Amazon Transcribe<br/>Speech-to-Text]
        Bedrock[🤖 Amazon Bedrock<br/>Claude 3 Haiku]
        Comprehend[🔍 Amazon Comprehend<br/>PII Redaction]
    end

    subgraph Data [AWS Storage & Data]
        DynamoDB[(🗄️ DynamoDB<br/>Ledger & Users)]
        S3[🪣 Amazon S3<br/>Encrypted Audio]
    end

    subgraph Security [AWS Security & Messaging]
        KMS[🔑 AWS KMS<br/>Encryption]
        SNS[💬 Amazon SNS<br/>WhatsApp/SMS Reminders]
    end

    %% Client to API
    VoiceInput -- Audio Stream --> Gateway
    UI -- GraphQL/REST --> Gateway

    %% API to compute & storage
    Gateway -- Trigger --> IntentEngine
    Gateway -- Fetch/Update --> DynamoDB
    IntentEngine -- Save Audio --> S3

    %% Intent Engine Logic
    IntentEngine -- 1. Send Audio --> Transcribe
    Transcribe -- 2. Return Text --> IntentEngine
    IntentEngine -- 3. Send Text --> Comprehend
    Comprehend -- 4. Cleaned Text --> IntentEngine
    IntentEngine -- 5. Send Prompt + Text --> Bedrock
    Bedrock -- 6. Return JSON Intent --> IntentEngine
    IntentEngine -- 7. Store Transaction --> DynamoDB

    %% Zuno Score Logic
    DynamoDB -- Stream/Trigger --> ScoreEngine
    ScoreEngine -- Update Score --> DynamoDB

    %% Recovery Logic
    DynamoDB -- Daily Scan --> RecoveryAgent
    RecoveryAgent -- Trigger Reminder --> SNS

    %% Security
    S3 -. Encrypted with .-> KMS
    DynamoDB -. Encrypted with .-> KMS
```
