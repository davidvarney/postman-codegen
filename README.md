# Postman CodeGen

Generate code from a Postman Collection in different ways for different languages.

This tool came from a need to quickly generate Guzzle code from a given Postman Collection for research related purposes. However, Guzzle is/was not available within the Postman app at the time I needed it and is/was only available via the Postman Labs code generator node package.

## Install/Setup

### Clone the repo
```shell
$ git clone git@github.com:movehq/postman-codegen.git
```
### Install node dependencies
```shell
$ npm install
```

### Link the node bin command (optional)
```shell
$ npm link
```
#### Note
If you do not link the bin command `codegen` you will need to run all of the commands in this readme via `./cli.js`
###### EX:
Linked
```shell
$ codegen -l php -v guzzle -f "./collections/mycollection.json"
```
Not Linked
```shell
$ ./cli.js -l php -v guzzle -f "./collections/mycollection.json"
```
###### Unlink EX:
First try this
```shell
$ npm unlink
```
If that doesn't work then try this method... 

First, list out all of the global npm commands
```shell
$ npm ls --global --depth 0
```
Then make sure you find the correct one and run this
```shell
$ sudo npm rm --global postman-gen
```
...`postman-gen` is whatever the name is from the previous command output
## Run
### via Collection File
```shell
$ codegen --language php --variant guzzle --file "./collections/path/to/file.json"
or
$ codegen -l php -v guzzle -f "./collections/path/to/file.json" 
```
#### Note
There's an Okta Postman collection provided to serve as a sort of example collection.
That can be found in the `collections` dir found in the root of the project
```shell
postman-codegen/ $ ls -la collections
drwxr-xr-x   3 user  group     96 Apr 15 13:50 .
drwxr-xr-x  13 user  group    416 Apr 20 14:59 ..
-rw-r--r--   1 user  group  32620 Apr 15 13:43 Authentication-Okta-API.postman_collection.json
```
Run the included file...
```shell
$ codegen -l ocaml -v Cohttp -f "./collections/Authentication-Okta-API.postman_collection.json"
```
### via Postman API Token
```shell
$ codegen --language nodejs --variant axios --apitoken POSTMAN-API-TOKEN-HERE
or
$ codegen -l nodejs -v axios -a POSTMAN-API-TOKEN-HERE
```
Upon running this with an api token you will be presented with a list of your associated Postman Collections
#### Postman API Info
You can go to the following links to find out more about obtaining a Postman API token...

- [Postman API](https://learning.postman.com/docs/developer/intro-api/)
- [Obtain Postman API Key](https://learning.postman.com/docs/developer/intro-api/#generating-a-postman-api-key)
### List available Languages & Variants
```shell
$ codegen --listlangs
or
$ codegen --ll
```
Should look something like this...
```shell
####################
#######Format#######
####################

Language
....Variant
####################

c
....libcurl
csharp
....RestSharp
curl
....cURL
dart
....http
go
....Native
http
....HTTP
java
....OkHttp
....Unirest
javascript
....Fetch
....XHR
....jQuery
nodejs
....Axios
....Native
....Request
....Unirest
objective-c
....NSURLSession
ocaml
....Cohttp
php
....Guzzle
....HTTP_Request2
....cURL
....pecl_http
powershell
....RestMethod
python
....Requests
....http.client
ruby
....Net::HTTP
shell
....Httpie
....wget
swift
....URLSession
```
## Output
- All output for files can be found in the `output` directory in the root of the project
- Each file will be named with whatever the postman request has saved for the name
- All output will also be thrown to the screen similar to the following format
###### EX:
```shell
$ codegen -l curl -v curl -f file
request name (filename)
=========================================
curl --location --request POST 'https://api.example.com/api/token' \
--header 'Content-Type: application/json' \
--data-urlencode 'username={{username}}' \
--data-urlencode 'password={{password}}'
=========================================
=========================================
=========================================
request name (filename)
=========================================
curl --location --request GET 'https://api.example.com/api/user/1' \
--header 'Content-Type: application/json' \
--header 'Authorization: Bearer JWT_TOKEN' \
--data-raw ''
=========================================
=========================================
=========================================
```
## ToDo
- error handling
- proper file types for each language when creating output files?
- tests?
- use inquirer for most/all yarg options?
- incorporate postman environment files to auto-fill params
- use dotenv for some of the options?

