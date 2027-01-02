<p align="center">
<img src="https://user-images.githubusercontent.com/8291514/213727234-cda046d6-28c6-491a-b284-b86c5cede25d.png#gh-light-mode-only">
<img src="https://user-images.githubusercontent.com/8291514/213727225-56186826-bee8-43b5-9b15-86e839d89393.png#gh-dark-mode-only">
</p>

# Supabase

[Supabase](https://supabase.com) ni jukwaa la uundaji programu linalotumia Postgres. Tunajenga vipengele vya Firebase kwa kutumia zana huria za kiwango cha biashara.

- [x] Hifadhidata ya Postgres inayopangishwa. [Nyaraka](https://supabase.com/docs/guides/database/overview)
- [x] Uthibitishaji na Uidhinishaji. [Nyaraka](https://supabase.com/docs/guides/auth)
- [x] API zinazozalishwa kiotomatiki.
  - [x] REST. [Nyaraka](https://supabase.com/docs/guides/api)
  - [x] GraphQL. [Nyaraka](https://supabase.com/docs/guides/graphql)
  - [x] Usajili wa matukio ya wakati halisi (Realtime). [Nyaraka](https://supabase.com/docs/guides/realtime)
- [x] Vitendakazi (Functions).
  - [x] Vitendakazi vya Hifadhidata. [Nyaraka](https://supabase.com/docs/guides/database/functions)
  - [x] Edge Functions. [Nyaraka](https://supabase.com/docs/guides/functions)
- [x] Hifadhi ya Faili. [Nyaraka](https://supabase.com/docs/guides/storage)
- [x] Zana za AI na Vekta (Embeddings). [Nyaraka](https://supabase.com/docs/guides/ai)
- [x] Dashibodi.

![Dashibodi ya Supabase](https://raw.githubusercontent.com/supabase/supabase/master/apps/www/public/images/github/supabase-dashboard.png)

Fuatilia matoleo ("releases") ya hazina hii ili upate taarifa za masasisho makubwa.

<kbd><img src="https://raw.githubusercontent.com/supabase/supabase/d5f7f413ab356dc1a92075cb3cee4e40a957d5b1/web/static/watch-repo.gif" alt="Fuatilia hazina hii"/></kbd>

## Nyaraka

Kwa nyaraka kamili, tembelea [supabase.com/docs](https://supabase.com/docs)

Ili kujua jinsi ya kuchangia, tembelea [Kuanza](../DEVELOPERS.md)

## Jumuiya na Usaidizi

- [Jukwaa la Jumuiya](https://github.com/supabase/supabase/discussions). Linafaa kwa: usaidizi wakati wa kujenga na majadiliano kuhusu mbinu bora za hifadhidata.
- [GitHub Issues](https://github.com/supabase/supabase/issues). Inafaa kwa: hitilafu na makosa unayokutana nayo unapotumia Supabase.
- [Usaidizi kwa Barua Pepe](https://supabase.com/docs/support#business-support). Unafaa kwa: matatizo ya hifadhidata au miundombinu yako.
- [Discord](https://discord.supabase.com). Inafaa kwa: kushiriki programu zako na kujumuika na jumuiya.

## Jinsi inavyofanya kazi

Supabase ni muunganiko wa zana huria. Tunajenga vipengele vya Firebase kwa kutumia bidhaa huria za kiwango cha biashara. Ikiwa zana na jumuiya tayari zipo, zenye leseni ya MIT, Apache 2 au leseni huria inayolingana nazo, tutazitumia na kuziunga mkono. Ikiwa zana haipo, tunaiunda wenyewe na kuifanya huria. Supabase si ulinganifu wa moja kwa moja (1-kwa-1) wa Firebase. Lengo letu ni kuwapa wasanidi programu uzoefu unaofanana na wa Firebase kwa kutumia zana huria.

**Muundo wa Mfumo**

Supabase ni [jukwaa linalopangishwa](https://supabase.com/dashboard). Unaweza kujisajili na kuanza kuitumia bila kusakinisha chochote.
Unaweza pia [kuipangisha mwenyewe](https://supabase.com/docs/guides/self-hosting) na [kuunda programu kwenye kompyuta yako](https://supabase.com/docs/guides/local-development).

![Muundo wa mfumo](../apps/docs/public/img/supabase-architecture.svg)

- [Postgres](https://www.postgresql.org/) ni mfumo wa hifadhidata wa aina ya object-relational wenye zaidi ya miaka 30 ya maendeleo endelevu, unaosifika kwa kutegemewa, uthabiti wa vipengele na utendaji.
- [Realtime](https://github.com/supabase/realtime) ni seva ya Elixir inayokuwezesha kusikiliza uingizaji, usasishaji na ufutaji wa data za PostgreSQL kwa kutumia websockets. Realtime hukagua mara kwa mara (polls) uwezo wa replication uliojengewa ndani ya Postgres ili kubaini mabadiliko ya hifadhidata, huyageuza kuwa JSON, kisha huitangaza JSON hiyo kwa wateja walioidhinishwa kupitia websockets.
- [PostgREST](http://postgrest.org/) ni seva ya wavuti inayoigeuza hifadhidata yako ya PostgreSQL moja kwa moja kuwa API ya RESTful.
- [GoTrue](https://github.com/supabase/auth) ni API ya uthibitishaji inayotumia JWT, inayorahisisha usajili wa watumiaji, kuingia na usimamizi wa vipindi (sessions) katika programu zako.
- [Storage](https://github.com/supabase/storage) ni API ya RESTful ya kusimamia faili katika S3, huku Postgres ikishughulikia ruhusa.
- [pg_graphql](http://github.com/supabase/pg_graphql/) ni kiendelezi cha PostgreSQL kinachotoa API ya GraphQL.
- [postgres-meta](https://github.com/supabase/postgres-meta) ni API ya RESTful ya kusimamia Postgres yako, inayokuwezesha kupata majedwali, kuongeza majukumu (roles), kuendesha hoja (queries) na mengineyo.
- [Envoy](https://github.com/envoyproxy/envoy) ni proksi ya cloud-native yenye utendaji wa juu, inayotumika kwenye mipaka ya mtandao na kati ya huduma (edge and service proxy).

#### Maktaba za wateja (Client libraries)

Maktaba zetu za wateja zimejengwa kwa moduli. Kila maktaba ndogo ni utekelezaji unaojitegemea kwa mfumo mmoja wa nje. Hii ni mojawapo ya njia tunazotumia kuunga mkono zana zilizopo.

<table style="table-layout:fixed; white-space: nowrap;">
  <tr>
    <th>Lugha</th>
    <th>Maktaba</th>
    <th colspan="5">Maktaba za vipengele (zimejumuishwa ndani ya maktaba ya Supabase)</th>
  </tr>
  <!-- notranslate -->
  <tr>
    <th></th>
    <th>Supabase</th>
    <th><a href="https://github.com/postgrest/postgrest" target="_blank" rel="noopener noreferrer">PostgREST</a></th>
    <th><a href="https://github.com/supabase/auth" target="_blank" rel="noopener noreferrer">GoTrue</a></th>
    <th><a href="https://github.com/supabase/realtime" target="_blank" rel="noopener noreferrer">Realtime</a></th>
    <th><a href="https://github.com/supabase/storage" target="_blank" rel="noopener noreferrer">Storage</a></th>
    <th>Functions</th>
  </tr>
  <!-- TEMPLATE FOR NEW ROW -->
  <!-- START ROW
  <tr>
    <td>lang</td>
    <td><a href="https://github.com/supabase-community/supabase-lang" target="_blank" rel="noopener noreferrer">supabase-lang</a></td>
    <td><a href="https://github.com/supabase-community/postgrest-lang" target="_blank" rel="noopener noreferrer">postgrest-lang</a></td>
    <td><a href="https://github.com/supabase-community/gotrue-lang" target="_blank" rel="noopener noreferrer">gotrue-lang</a></td>
    <td><a href="https://github.com/supabase-community/realtime-lang" target="_blank" rel="noopener noreferrer">realtime-lang</a></td>
    <td><a href="https://github.com/supabase-community/storage-lang" target="_blank" rel="noopener noreferrer">storage-lang</a></td>
  </tr>
  END ROW -->
  <!-- /notranslate -->
  <th colspan="7">⚡️ Rasmi ⚡️</th>
  <!-- notranslate -->
  <tr>
    <td>JavaScript (TypeScript)</td>
    <td><a href="https://github.com/supabase/supabase-js" target="_blank" rel="noopener noreferrer">supabase-js</a></td>
    <td><a href="https://github.com/supabase/supabase-js/tree/master/packages/core/postgrest-js" target="_blank" rel="noopener noreferrer">postgrest-js</a></td>
    <td><a href="https://github.com/supabase/supabase-js/tree/master/packages/core/auth-js" target="_blank" rel="noopener noreferrer">auth-js</a></td>
    <td><a href="https://github.com/supabase/supabase-js/tree/master/packages/core/realtime-js" target="_blank" rel="noopener noreferrer">realtime-js</a></td>
    <td><a href="https://github.com/supabase/supabase-js/tree/master/packages/core/storage-js" target="_blank" rel="noopener noreferrer">storage-js</a></td>
    <td><a href="https://github.com/supabase/supabase-js/tree/master/packages/core/functions-js" target="_blank" rel="noopener noreferrer">functions-js</a></td>
  </tr>
    <tr>
    <td>Flutter</td>
    <td><a href="https://github.com/supabase/supabase-flutter" target="_blank" rel="noopener noreferrer">supabase-flutter</a></td>
    <td><a href="https://github.com/supabase/supabase-flutter/tree/main/packages/postgrest" target="_blank" rel="noopener noreferrer">postgrest</a></td>
    <td><a href="https://github.com/supabase/supabase-flutter/tree/main/packages/supabase_auth" target="_blank" rel="noopener noreferrer">supabase_auth</a></td>
    <td><a href="https://github.com/supabase/supabase-flutter/tree/main/packages/supabase_realtime" target="_blank" rel="noopener noreferrer">supabase_realtime</a></td>
    <td><a href="https://github.com/supabase/supabase-flutter/tree/main/packages/supabase_storage" target="_blank" rel="noopener noreferrer">supabase_storage</a></td>
    <td><a href="https://github.com/supabase/supabase-flutter/tree/main/packages/supabase_functions" target="_blank" rel="noopener noreferrer">supabase_functions</a></td>
  </tr>
  <tr>
    <td>Swift</td>
    <td><a href="https://github.com/supabase/supabase-swift" target="_blank" rel="noopener noreferrer">supabase-swift</a></td>
    <td><a href="https://github.com/supabase/supabase-swift/tree/main/Sources/PostgREST" target="_blank" rel="noopener noreferrer">postgrest-swift</a></td>
    <td><a href="https://github.com/supabase/supabase-swift/tree/main/Sources/Auth" target="_blank" rel="noopener noreferrer">auth-swift</a></td>
    <td><a href="https://github.com/supabase/supabase-swift/tree/main/Sources/Realtime" target="_blank" rel="noopener noreferrer">realtime-swift</a></td>
    <td><a href="https://github.com/supabase/supabase-swift/tree/main/Sources/Storage" target="_blank" rel="noopener noreferrer">storage-swift</a></td>
    <td><a href="https://github.com/supabase/supabase-swift/tree/main/Sources/Functions" target="_blank" rel="noopener noreferrer">functions-swift</a></td>
  </tr>
  <tr>
    <td>Python</td>
    <td><a href="https://github.com/supabase/supabase-py" target="_blank" rel="noopener noreferrer">supabase-py</a></td>
    <td><a href="https://github.com/supabase/postgrest-py" target="_blank" rel="noopener noreferrer">postgrest-py</a></td>
    <td><a href="https://github.com/supabase/gotrue-py" target="_blank" rel="noopener noreferrer">gotrue-py</a></td>
    <td><a href="https://github.com/supabase/realtime-py" target="_blank" rel="noopener noreferrer">realtime-py</a></td>
    <td><a href="https://github.com/supabase/storage-py" target="_blank" rel="noopener noreferrer">storage-py</a></td>
    <td><a href="https://github.com/supabase/functions-py" target="_blank" rel="noopener noreferrer">functions-py</a></td>
  </tr>
  <tr>
    <td>C#</td>
    <td><a href="https://github.com/supabase/supabase-csharp" target="_blank" rel="noopener noreferrer">supabase-csharp</a></td>
    <td><a href="https://github.com/supabase-community/postgrest-csharp" target="_blank" rel="noopener noreferrer">postgrest-csharp</a></td>
    <td><a href="https://github.com/supabase-community/gotrue-csharp" target="_blank" rel="noopener noreferrer">gotrue-csharp</a></td>
    <td><a href="https://github.com/supabase-community/realtime-csharp" target="_blank" rel="noopener noreferrer">realtime-csharp</a></td>
    <td><a href="https://github.com/supabase-community/storage-csharp" target="_blank" rel="noopener noreferrer">storage-csharp</a></td>
    <td><a href="https://github.com/supabase-community/functions-csharp" target="_blank" rel="noopener noreferrer">functions-csharp</a></td>
  </tr>
  <tr>
    <td>Kotlin</td>
    <td><a href="https://github.com/supabase/supabase-kt" target="_blank" rel="noopener noreferrer">supabase-kt</a></td>
    <td><a href="https://github.com/supabase/supabase-kt/tree/master/Postgrest" target="_blank" rel="noopener noreferrer">postgrest-kt</a></td>
    <td><a href="https://github.com/supabase/supabase-kt/tree/master/Auth" target="_blank" rel="noopener noreferrer">auth-kt</a></td>
    <td><a href="https://github.com/supabase/supabase-kt/tree/master/Realtime" target="_blank" rel="noopener noreferrer">realtime-kt</a></td>
    <td><a href="https://github.com/supabase/supabase-kt/tree/master/Storage" target="_blank" rel="noopener noreferrer">storage-kt</a></td>
    <td><a href="https://github.com/supabase/supabase-kt/tree/master/Functions" target="_blank" rel="noopener noreferrer">functions-kt</a></td>
  </tr>
  <!-- /notranslate -->
  <th colspan="7">💚 Jumuiya 💚</th>
  <!-- notranslate -->
  <tr>
    <td>Go</td>
    <td>-</td>
    <td><a href="https://github.com/supabase-community/postgrest-go" target="_blank" rel="noopener noreferrer">postgrest-go</a></td>
    <td><a href="https://github.com/supabase-community/gotrue-go" target="_blank" rel="noopener noreferrer">gotrue-go</a></td>
    <td>-</td>
    <td><a href="https://github.com/supabase-community/storage-go" target="_blank" rel="noopener noreferrer">storage-go</a></td>
    <td><a href="https://github.com/supabase-community/functions-go" target="_blank" rel="noopener noreferrer">functions-go</a></td>
  </tr>
  <tr>
    <td>Java</td>
    <td>-</td>
    <td>-</td>
    <td><a href="https://github.com/supabase-community/gotrue-java" target="_blank" rel="noopener noreferrer">gotrue-java</a></td>
    <td>-</td>
    <td><a href="https://github.com/supabase-community/storage-java" target="_blank" rel="noopener noreferrer">storage-java</a></td>
    <td>-</td>
  </tr>
  <tr>
    <td>Ruby</td>
    <td><a href="https://github.com/supabase-community/supabase-rb" target="_blank" rel="noopener noreferrer">supabase-rb</a></td>
    <td><a href="https://github.com/supabase-community/postgrest-rb" target="_blank" rel="noopener noreferrer">postgrest-rb</a></td>
    <td>-</td>
    <td>-</td>
    <td>-</td>
    <td>-</td>
  </tr>
  <tr>
    <td>Rust</td>
    <td>-</td>
    <td><a href="https://github.com/supabase-community/postgrest-rs" target="_blank" rel="noopener noreferrer">postgrest-rs</a></td>
    <td>-</td>
    <td>-</td>
    <td>-</td>
    <td>-</td>
  </tr>
  <tr>
    <td>Godot Engine (GDScript)</td>
    <td><a href="https://github.com/supabase-community/godot-engine.supabase" target="_blank" rel="noopener noreferrer">supabase-gdscript</a></td>
    <td>-</td>
    <td>-</td>
    <td>-</td>
    <td>-</td>
    <td>-</td>
  </tr>
  <!-- /notranslate -->
</table>

## Beji

![Imeundwa kwa Supabase](../apps/www/public/badge-made-with-supabase.svg)

```md
[![Made with Supabase](https://supabase.com/badge-made-with-supabase.svg)](https://supabase.com)
```

```html
<a href="https://supabase.com">
  <img
    width="168"
    height="30"
    src="https://supabase.com/badge-made-with-supabase.svg"
    alt="Made with Supabase"
  />
</a>
```

![Imeundwa kwa Supabase (mandhari meusi)](../apps/www/public/badge-made-with-supabase-dark.svg)

```md
[![Made with Supabase](https://supabase.com/badge-made-with-supabase-dark.svg)](https://supabase.com)
```

```html
<a href="https://supabase.com">
  <img
    width="168"
    height="30"
    src="https://supabase.com/badge-made-with-supabase-dark.svg"
    alt="Made with Supabase"
  />
</a>
```

## Tafsiri

- [Orodha ya tafsiri](/i18n/languages.md)
