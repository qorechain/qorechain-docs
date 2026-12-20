---
slug: /developer-guide/usdt-gas
title: "USDT로 가스 지불하기"
sidebar_label: USDT로 가스 지불하기
---

# USDT로 가스 지불하기 {#usdt-gas}

QoreChain은 QOR 이외의, 목록에 등록된 토큰으로 수수료를 받을 수 있습니다. 체인이 해당 토큰을 받고, 그 토큰의 QOR 가치로 수수료를 지불합니다. 이 메커니즘은 가스 추상화 모듈입니다. USDT의 경우 v3.3.0에 설치되어 있으며 <strong>꺼져 있습니다</strong>.

:::caution 상태
<strong>USDT로 가스를 지불하는 기능은 v3.3.0에 내장되어 있으며 거버넌스를 통해 메인넷에서 단계적으로 열립니다.</strong> 메인넷에서는 활성화되어 있지 않습니다. 테스트넷에서는 메커니즘이 동작하지만 USDT가 등록되어 있지 않아 `uqor`만 허용됩니다(2026년 12월 20일에 확인). USDT는 거버넌스가 토큰을 등록하고 변환 버퍼를 채운 뒤에만 등록될 수 있습니다.
:::

## 동작 방식 {#how}

1. 트랜잭션은 정확히 하나의 코인으로 된 수수료를 포함합니다. denom이 `uqor`이면 일반 수수료 경로가 실행됩니다. 다른 denom이면 변환 경로가 실행됩니다.
2. 토큰은 거버넌스가 정한 허용 수수료 토큰 목록에 있어야 합니다. 없으면 트랜잭션은 거부됩니다.
3. 체인은 거버넌스가 정한 환율로 수수료를 QOR로 평가합니다. 환율은 지정된 높이에서 만료되는 고정 환율이거나 QoreChain 풀에서 가져온 가격입니다. 거버넌스가 정한 작은 마진이 적용되며, 변환된 수수료는 QOR 수수료와 같은 최소 가스 가격을 충족해야 합니다.
4. 수수료 토큰은 모듈 버퍼(플로트)로 들어갑니다. 플로트가 QOR 가치를 수수료 수집기에 지급합니다. 거버넌스가 플로트를 채워야 하며, 플로트가 지급할 수 없으면 트랜잭션은 거부됩니다.
5. 모든 네이티브 레인 트랜잭션과 마찬가지로 이 트랜잭션에도 하이브리드 양자내성 서명이 필요합니다. [양자내성 서명](/developer-guide/post-quantum-signing)을 참조하세요.

이는 네이티브 레인(Cosmos 트랜잭션) 기능입니다. EVM 트랜잭션만 보내는 지갑은 사용하지 않습니다.

## 상태 읽기 {#read}

```bash
qorechaind query gasabstraction config
qorechaind query gasabstraction accepted-tokens
qorechaind query gasabstraction conversion-rate <denom>
qorechaind query gasabstraction float
```

REST(테스트넷 기본 주소 `https://api-testnet.qore.host`):

- `GET /qorechain/gasabstraction/v1/config`
- `GET /qorechain/gasabstraction/v1/conversion_rate?denom=<denom>`
- `GET /qorechain/gasabstraction/v1/float`

2026년 12월 20일에 테스트넷이 응답한 내용:

- `config`: `enabled`는 `true`이고, 허용 토큰에는 `uqor`만 있습니다.
- `conversion_rate?denom=uqor`: 환율 `1.0`, `usable: true`.
- `conversion_rate?denom=qcb/ethereum/USDT`: `usable: false`, 사유 `not accepted for fee payment`.
- `float`: 잔액 5 `uqor`.

지갑은 먼저 `conversion_rate`를 읽어야 합니다. `usable`은 토큰으로 지금 수수료를 지불할 수 있는지 알려 주고, `reason`은 그렇지 않은 이유를 알려 줍니다.

## 거버넌스가 활성화할 때의 예시 {#example}

:::note 테스트되지 않은 예시
USDT는 아직 어떤 네트워크에도 등록되어 있지 않으므로 이 예시는 실행된 적이 없습니다. denom과 금액은 설명용입니다. 거버넌스가 등록한 denom과 쿼리가 반환하는 환율을 사용하세요.
:::

```bash
qorechaind tx bank send mykey <recipient> 1000uqor \
  --fees 60000qcb/ethereum/USDT --gas 200000 \
  --chain-id qorechain-diana --generate-only > tx.json
qorechaind tx pqc cosign tx.json --from mykey --pqc-key mypqckey --chain-id qorechain-diana
```

시뮬레이션으로 가스를 추정한 다음, 변환 후 QOR 최소값을 충족하는 수수료를 등록된 토큰으로 여유를 두고 선택하세요.

## 한계 {#limits}

- 메인넷에서는 꺼져 있고 테스트넷에는 등록되어 있지 않습니다. 현재는 여기 있는 어떤 것도 사용할 수 없습니다.
- 어떤 USDT를 허용할지는 거버넌스의 선택입니다. 서로 다른 브리지 경로의 USDT는 하나의 대체 가능한 토큰이 아니라 서로 다른 denom입니다.
- 버퍼가 비어 있거나 환율을 사용할 수 없으면 USDT로 지불한 트랜잭션은 거부됩니다. 수수료용 QOR를 일부 보유하세요.

관련 문서: [QCB 브리지](/developer-guide/qcb-bridge), [체인 파라미터](/appendix/chain-parameters).
